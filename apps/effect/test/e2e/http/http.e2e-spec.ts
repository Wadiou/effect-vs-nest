import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "../../helpers/test-app.js";

const post = (body: object, headers: Record<string, string> = {}) => ({
	method: "POST",
	headers: { "content-type": "application/json", ...headers },
	body: JSON.stringify(body),
});

describe("HTTP", () => {
	let testApp: TestApp;

	beforeAll(async () => {
		testApp = await createTestApp();
	});

	afterAll(async () => {
		await testApp.close();
	});

	const request = async (path: string, init?: RequestInit) =>
		testApp.app.request(path, init);

	// signs up over HTTP and returns the account and its session cookie
	const signUp = async (extra: object = {}, cookie = "") => {
		const response = await request(
			"/api/auth/sign-up/email",
			post(
				{
					name: "Test",
					email: `${crypto.randomUUID()}@test.dev`,
					password: "password1234",
					...extra,
				},
				{ cookie },
			),
		);
		const body: unknown = await response.json();
		return {
			body,
			cookie: response.headers
				.getSetCookie()
				.map((value) => value.split(";")[0])
				.join("; "),
		};
	};

	it("lets an account save its language, and only a known one", async () => {
		const { cookie } = await signUp();
		const headers = { cookie, origin: "http://localhost:4000" };

		const saved = await request(
			"/api/auth/update-user",
			post({ locale: "fr" }, headers),
		);
		const refused = await request(
			"/api/auth/update-user",
			post({ locale: "de" }, headers),
		);

		expect(saved.status).toBe(200);
		expect(refused.status).toBe(400);
	});

	it("answers health", async () => {
		const response = await request("/health");

		await expect(response.json()).resolves.toStrictEqual({ status: "ok" });
	});

	it("lists products wrapped, without a session, and quotes the trace", async () => {
		const response = await request("/products?page=1");

		expect(response.headers.get("x-trace-id")).toMatch(/^[\da-f]{32}$/u);
		await expect(response.json()).resolves.toMatchObject({
			message: "Operation completed successfully.",
			data: { page: 1 },
		});
	});

	it.each([
		["GET", "/orders"],
		["POST", "/orders"],
		["GET", `/orders/${crypto.randomUUID()}`],
		["POST", `/orders/${crypto.randomUUID()}/cancel`],
		["POST", "/products"],
		["PATCH", `/products/${crypto.randomUUID()}`],
	])("refuses %s %s without a session", async (method, path) => {
		const response = await request(path, { method });

		expect(response.status).toBe(401);
		await expect(response.json()).resolves.toMatchObject({
			defined: true,
			data: { code: "UNAUTHORIZED" },
		});
	});

	it("ignores the role sent at sign up and keeps out of admin routes", async () => {
		const account = await signUp({ role: "admin" });

		const refused = await request(
			"/products",
			post(
				{ name: "x", description: "", priceCents: 1, stock: 1 },
				{ cookie: account.cookie },
			),
		);

		expect(account.body).toMatchObject({ user: { role: "customer" } });
		expect(refused.status).toBe(403);
		await expect(refused.json()).resolves.toMatchObject({
			defined: true,
			data: { code: "FORBIDDEN" },
		});
	});

	it("answers 422 for a wrong input", async () => {
		const response = await request("/products/not-a-uuid");

		expect(response.status).toBe(422);
		await expect(response.json()).resolves.toMatchObject({
			code: "INPUT_VALIDATION_FAILED",
		});
	});

	it("answers in the language of the request", async () => {
		const french = { headers: { "accept-language": "fr" } };
		const missing = await request(`/products/${crypto.randomUUID()}`, french);
		const refused = await request("/orders", {
			headers: { cookie: "LOCALE=ar" },
		});
		const listed = await request("/products", french);

		await expect(missing.json()).resolves.toMatchObject({
			message: "Produit introuvable.",
		});
		await expect(refused.json()).resolves.toMatchObject({
			message: "يجب تسجيل الدخول للقيام بهذا الإجراء.",
		});
		await expect(listed.json()).resolves.toMatchObject({
			message: "Opération réussie.",
		});
	});

	it("keeps the language of sign up on the account", async () => {
		const account = await signUp({}, "LOCALE=fr");

		const missing = await request(`/orders/${crypto.randomUUID()}`, {
			headers: { cookie: account.cookie },
		});

		expect(account.body).toMatchObject({ user: { locale: "fr" } });
		await expect(missing.json()).resolves.toMatchObject({
			message: "Commande introuvable.",
		});
	});

	it("refuses a body over 100 KiB", async () => {
		const response = await request(
			"/orders",
			post({ value: "x".repeat(100 * 1024) }),
		);

		expect(response.status).toBe(413);
	});
});
