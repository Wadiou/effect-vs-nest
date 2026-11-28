import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "../../helpers/test-app.js";

const KEYBOARD = {
	name: "Mechanical keyboard",
	description: "Tactile switches",
	priceCents: 8900,
	stock: 3,
};

describe("products", () => {
	let testApp: TestApp;
	let admin: Headers;

	beforeAll(async () => {
		testApp = await createTestApp();
		admin = await testApp.login("admin");
	});

	afterAll(async () => {
		await testApp.close();
	});

	const products = () => testApp.client(admin).products;

	const create = async (name: string) =>
		products().create({ ...KEYBOARD, name });

	it("creates a product and answers it wrapped", async () => {
		await expect(products().create(KEYBOARD)).resolves.toMatchObject({
			message: "Product created.",
			data: KEYBOARD,
		});
	});

	it("searches by part of the name, with wildcards as plain text", async () => {
		await create("Trackball 100%");

		await expect(
			products().list({ search: "trackball" }),
		).resolves.toMatchObject({ data: { total: 1 } });
		await expect(products().list({ search: "%%" })).resolves.toMatchObject({
			data: { total: 0 },
		});
	});

	it("updates only the fields sent", async () => {
		const { data } = await create("Mouse");

		const updated = await products().update({ id: data.id, stock: 9 });

		expect(updated.data).toStrictEqual({ ...data, stock: 9 });
	});

	it("answers PRODUCT_NOT_FOUND for a missing product", async () => {
		await expect(
			products().get({ id: crypto.randomUUID() }),
		).rejects.toMatchObject({
			code: "NOT_FOUND",
			data: { code: "PRODUCT_NOT_FOUND" },
		});
	});
});
