import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { product } from "@repo/db";
import request from "supertest";

import { DrizzleService } from "@/drizzle/drizzle.service.js";

import { createTestApp } from "../helpers/create-test-app.js";
import { waitForEmail } from "../helpers/mailpit.js";

describe("Emails", () => {
	let app: NestFastifyApplication;

	beforeAll(async () => {
		app = await createTestApp();
	});

	afterAll(async () => {
		await app.close();
	});

	it("welcomes a new account and confirms its order, in its language", async () => {
		const agent = request.agent(app.getHttpServer());
		const email = `${crypto.randomUUID()}@test.dev`;
		await agent
			.post("/api/auth/sign-up/email")
			.set("cookie", "LOCALE=fr")
			.send({ name: "Test", email, password: "password1234" })
			.expect(200);
		const [item] = await app
			.get(DrizzleService)
			.db.insert(product)
			.values({ name: "Mug", description: "", priceCents: 1400, stock: 5 })
			.returning();

		await agent
			.post("/orders")
			.send({ items: [{ productId: item?.id, quantity: 2 }] })
			.expect(200);

		const welcome = await waitForEmail(email, "Bienvenue");
		const confirmation = await waitForEmail(email, "Votre commande #");
		expect(welcome.html).toContain("http://localhost:4000/fr/");
		expect(confirmation.html).toContain("Mug");
		expect(confirmation.html).toContain("http://localhost:4000/fr/orders/");
	});
});
