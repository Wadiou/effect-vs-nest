import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import request from "supertest";

import { createTestApp } from "../helpers/create-test-app.js";

describe("HTTP", () => {
	let app: NestFastifyApplication;

	beforeAll(async () => {
		app = await createTestApp();
	});

	afterAll(async () => {
		await app.close();
	});

	const server = () => request(app.getHttpServer());

	it("answers health", async () => {
		await server().get("/health").expect(200, { status: "ok" });
	});

	it("lists products wrapped, without a session", async () => {
		const response = await server().get("/products?page=1").expect(200);

		expect(response.body).toMatchObject({
			message: "Operation completed successfully",
			data: { page: 1 },
		});
	});

	it("asks for a session on orders", async () => {
		const response = await server().get("/orders").expect(401);

		expect(response.body).toMatchObject({
			defined: true,
			code: "UNAUTHORIZED",
			data: { code: "UNAUTHORIZED" },
		});
	});

	it("ignores the role sent at sign up and keeps out of admin routes", async () => {
		const agent = request.agent(app.getHttpServer());
		const signUp = await agent
			.post("/api/auth/sign-up/email")
			.send({
				name: "Test",
				email: `${crypto.randomUUID()}@test.dev`,
				password: "password1234",
				role: "admin",
			})
			.expect(200);

		expect(signUp.body).toMatchObject({ user: { role: "customer" } });
		const refused = await agent
			.post("/products")
			.send({ name: "x", description: "", priceCents: 1, stock: 1 })
			.expect(403);
		expect(refused.body).toMatchObject({
			defined: true,
			data: { code: "FORBIDDEN" },
		});
	});

	it("answers 422 for a wrong input", async () => {
		const response = await server().get("/products/not-a-uuid").expect(422);

		expect(response.body).toMatchObject({ code: "INPUT_VALIDATION_FAILED" });
	});

	it("answers a wrapped error", async () => {
		const response = await server()
			.get(`/products/${crypto.randomUUID()}`)
			.expect(404);

		expect(response.body).toMatchObject({
			defined: true,
			code: "NOT_FOUND",
			data: { code: "PRODUCT_NOT_FOUND" },
		});
	});
});
