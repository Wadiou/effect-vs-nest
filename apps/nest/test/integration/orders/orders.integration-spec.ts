import type { TestingModule } from "@nestjs/testing";

import { DrizzleService } from "@/drizzle/drizzle.service.js";
import { truncatePublicSchema } from "@/drizzle/truncate-public-schema.js";
import { OrdersService } from "@/orders/orders.service.js";
import { ProductsService } from "@/products/products.service.js";

import { createTestSession } from "../../helpers/auth.helper.js";
import { createIntegrationTestModule } from "../../helpers/create-integration-test-module.js";

describe("orders", () => {
	let module: TestingModule;
	let orders: OrdersService;
	let products: ProductsService;

	beforeAll(async () => {
		module = await createIntegrationTestModule();
		await truncatePublicSchema(module.get(DrizzleService));
		orders = module.get(OrdersService);
		products = module.get(ProductsService);
	});

	afterAll(async () => {
		await module.close();
	});

	const createProduct = async (stock: number) =>
		await products.create({
			name: crypto.randomUUID(),
			description: "",
			priceCents: 500,
			stock,
		});

	const createBuyer = async () => {
		const { user } = await createTestSession(module);
		return user.id;
	};

	const stockOf = async (id: string) => {
		const { stock } = await products.get(id);
		return stock;
	};

	it("places an order and takes the stock", async () => {
		const item = await createProduct(5);
		const placed = await orders.create(await createBuyer(), [
			{ productId: item.id, quantity: 2 },
		]);

		expect(placed).toMatchObject({ status: "placed", totalCents: 1000 });
		await expect(stockOf(item.id)).resolves.toBe(3);
	});

	it("takes nothing when one line is out of stock", async () => {
		const plenty = await createProduct(5);
		const scarce = await createProduct(1);

		await expect(
			orders.create(await createBuyer(), [
				{ productId: plenty.id, quantity: 1 },
				{ productId: scarce.id, quantity: 2 },
			]),
		).rejects.toMatchObject({
			code: "CONFLICT",
			data: { code: "OUT_OF_STOCK" },
		});
		await expect(stockOf(plenty.id)).resolves.toBe(5);
	});

	it("sells the last item only once", async () => {
		const last = await createProduct(1);
		const buyers = await Promise.all(Array.from({ length: 5 }, createBuyer));
		const results = await Promise.allSettled(
			buyers.map(
				async (buyer) =>
					await orders.create(buyer, [{ productId: last.id, quantity: 1 }]),
			),
		);

		expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
		await expect(stockOf(last.id)).resolves.toBe(0);
	});

	it("returns the stock once when cancelled twice at the same time", async () => {
		const item = await createProduct(2);
		const buyer = await createBuyer();
		const { id } = await orders.create(buyer, [
			{ productId: item.id, quantity: 2 },
		]);
		const results = await Promise.allSettled([
			orders.cancel(buyer, id),
			orders.cancel(buyer, id),
		]);

		expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
		await expect(stockOf(item.id)).resolves.toBe(2);
	});

	it("hides an order from everyone else", async () => {
		const item = await createProduct(1);
		const { id } = await orders.create(await createBuyer(), [
			{ productId: item.id, quantity: 1 },
		]);
		const stranger = await createBuyer();
		const missing = { data: { code: "ORDER_NOT_FOUND" } };

		await expect(orders.get(stranger, id)).rejects.toMatchObject(missing);
		await expect(orders.cancel(stranger, id)).rejects.toMatchObject(missing);
		await expect(
			orders.list(stranger, { page: 1, pageSize: 12 }),
		).resolves.toMatchObject({ total: 0 });
	});
});
