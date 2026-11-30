import { locales } from "@repo/i18n/backend";
import { GLOBAL_THROTTLE } from "@repo/shared/auth";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { createTestApp, type TestApp } from "../../helpers/test-app.js";

// a fresh address per run, so the counts of an earlier run do not carry over
const address = () => crypto.randomUUID();

describe("rate limit", () => {
	let testApp: TestApp;

	beforeAll(async () => {
		testApp = await createTestApp();
	});

	afterAll(async () => {
		await testApp.close();
	});

	const call = async (client: string, path = "/orders", language = "en") =>
		testApp.app.request(path, {
			headers: { "x-forwarded-for": client, "accept-language": language },
		});

	it("refuses a procedure past its limit, before asking for a session", async () => {
		const client = address();
		for (let hit = 0; hit < GLOBAL_THROTTLE.limit; hit += 1) {
			// oxlint-disable-next-line no-await-in-loop -- counted one at a time
			const allowed = await call(client);
			expect(allowed.status).toBe(401);
		}

		const refused = await call(client, "/orders", "fr");
		const otherProcedure = await call(client, "/products");

		expect(refused.status).toBe(429);
		expect(refused.headers.get("retry-after")).toMatch(/^\d+$/u);
		await expect(refused.json()).resolves.toMatchObject({
			code: "TOO_MANY_REQUESTS",
			message: locales.fr.errors.TOO_MANY_REQUESTS,
			data: { code: "TOO_MANY_REQUESTS" },
		});
		// each procedure has its own count
		expect(otherProcedure.status).toBe(200);
	});
});

describe("rate limit when Redis is down", () => {
	let testApp: TestApp;

	beforeAll(async () => {
		// nothing listens on this port
		vi.stubEnv("REDIS_URL", "redis://localhost:1");
		testApp = await createTestApp();
	});

	afterAll(async () => {
		await testApp.close();
		vi.unstubAllEnvs();
	});

	it("lets the request through instead of failing it", async () => {
		const response = await testApp.app.request("/orders");

		expect(response.status).toBe(401);
	});
});
