import type { TestingModule } from "@nestjs/testing";
import { call } from "@orpc/server";

import { DrizzleService } from "@/drizzle/drizzle.service.js";
import { truncatePublicSchema } from "@/drizzle/truncate-public-schema.js";
import { ProductsController } from "@/products/products.controller.js";

import { mockTestRequest } from "../../helpers/auth.helper.js";
import { createIntegrationTestModule } from "../../helpers/create-integration-test-module.js";

const context = { request: mockTestRequest };
const KEYBOARD = {
	name: "Mechanical keyboard",
	description: "Tactile switches",
	priceCents: 8900,
	stock: 3,
};

describe("products", () => {
	let module: TestingModule;
	let controller: ProductsController;

	beforeAll(async () => {
		module = await createIntegrationTestModule();
		await truncatePublicSchema(module.get(DrizzleService));
		controller = module.get(ProductsController);
	});

	afterAll(async () => {
		await module.close();
	});

	const create = async (name: string) =>
		await call(controller.create(), { ...KEYBOARD, name }, { context });

	it("creates a product and answers it wrapped", async () => {
		const response = await call(controller.create(), KEYBOARD, { context });

		expect(response).toMatchObject({
			message: "Product created.",
			data: KEYBOARD,
		});
	});

	it("searches by part of the name, with wildcards as plain text", async () => {
		await create("Trackball 100%");
		const found = await call(
			controller.list(),
			{ search: "trackball" },
			{ context },
		);
		const wildcard = await call(
			controller.list(),
			{ search: "%%" },
			{ context },
		);

		expect(found.data.total).toBe(1);
		expect(wildcard.data.total).toBe(0);
	});

	it("updates only the fields sent", async () => {
		const { data } = await create("Mouse");
		const updated = await call(
			controller.update(),
			{ id: data.id, stock: 9 },
			{ context },
		);

		expect(updated.data).toStrictEqual({ ...data, stock: 9 });
	});

	it("answers PRODUCT_NOT_FOUND for a missing product", async () => {
		await expect(
			call(controller.get(), { id: crypto.randomUUID() }, { context }),
		).rejects.toMatchObject({
			code: "NOT_FOUND",
			data: { code: "PRODUCT_NOT_FOUND" },
		});
	});
});
