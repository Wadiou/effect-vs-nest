import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { waitForEmail } from "../../helpers/mailpit.js";
import { createTestApp, type TestApp } from "../../helpers/test-app.js";

describe("emails", () => {
	let testApp: TestApp;

	beforeAll(async () => {
		testApp = await createTestApp();
	});

	afterAll(async () => {
		await testApp.close();
	});

	it("welcomes a new account and confirms its order, in its language", async () => {
		const email = `${crypto.randomUUID()}@test.dev`;
		const signUp = await testApp.app.request("/api/auth/sign-up/email", {
			method: "POST",
			headers: {
				"content-type": "application/json",
				origin: "http://localhost:4000",
				cookie: "LOCALE=fr",
			},
			body: JSON.stringify({
				name: "Test",
				email,
				password: "password1234",
			}),
		});
		expect(signUp.status).toBe(200);
		const session = new Headers({
			cookie: signUp.headers
				.getSetCookie()
				.map((cookie) => cookie.split(";")[0])
				.join("; "),
		});
		const { data: item } = await testApp
			.client(await testApp.login("admin"))
			.products.create({
				name: "Mug",
				description: "",
				priceCents: 1400,
				stock: 5,
			});

		await testApp
			.client(session)
			.orders.create({ items: [{ productId: item.id, quantity: 2 }] });

		const welcome = await waitForEmail(email, "Bienvenue");
		const confirmation = await waitForEmail(email, "Votre commande #");
		expect(welcome.html).toContain("http://localhost:4000/fr/");
		expect(confirmation.html).toContain("Mug");
		expect(confirmation.html).toContain("http://localhost:4000/fr/orders/");
	});
});
