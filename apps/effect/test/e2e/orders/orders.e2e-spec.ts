import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "../../helpers/test-app.js";

describe("orders", () => {
	let testApp: TestApp;
	let admin: Headers;

	beforeAll(async () => {
		testApp = await createTestApp();
		admin = await testApp.login("admin");
	});

	afterAll(async () => {
		await testApp.close();
	});

	const createProduct = async (stock: number) => {
		const { data } = await testApp.client(admin).products.create({
			name: crypto.randomUUID(),
			description: "",
			priceCents: 500,
			stock,
		});
		return data;
	};

	const createBuyer = async () => testApp.client(await testApp.login()).orders;

	const stockOf = async (id: string) => {
		const { data } = await testApp.client().products.get({ id });
		return data.stock;
	};

	it("places an order and takes the stock", async () => {
		const item = await createProduct(5);
		const buyer = await createBuyer();

		const placed = await buyer.create({
			items: [{ productId: item.id, quantity: 2 }],
		});

		expect(placed).toMatchObject({
			message: "Order placed.",
			data: { status: "placed", totalCents: 1000 },
		});
		await expect(stockOf(item.id)).resolves.toBe(3);
	});

	it("takes nothing when one line is out of stock", async () => {
		const plenty = await createProduct(5);
		const scarce = await createProduct(1);
		const buyer = await createBuyer();

		await expect(
			buyer.create({
				items: [
					{ productId: plenty.id, quantity: 1 },
					{ productId: scarce.id, quantity: 2 },
				],
			}),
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
			buyers.map(async (buyer) =>
				buyer.create({ items: [{ productId: last.id, quantity: 1 }] }),
			),
		);

		expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
		await expect(stockOf(last.id)).resolves.toBe(0);
	});

	it("returns the stock once when cancelled twice at the same time", async () => {
		const item = await createProduct(2);
		const buyer = await createBuyer();
		const { data } = await buyer.create({
			items: [{ productId: item.id, quantity: 2 }],
		});

		const results = await Promise.allSettled([
			buyer.cancel({ id: data.id }),
			buyer.cancel({ id: data.id }),
		]);

		expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
		await expect(stockOf(item.id)).resolves.toBe(2);
	});

	it("hides an order from everyone else", async () => {
		const item = await createProduct(1);
		const owner = await createBuyer();
		const { data } = await owner.create({
			items: [{ productId: item.id, quantity: 1 }],
		});
		const stranger = await createBuyer();
		const missing = { data: { code: "ORDER_NOT_FOUND" } };

		await expect(stranger.get({ id: data.id })).rejects.toMatchObject(missing);
		await expect(stranger.cancel({ id: data.id })).rejects.toMatchObject(
			missing,
		);
		await expect(
			stranger.list({ page: 1, pageSize: 12 }),
		).resolves.toMatchObject({ data: { total: 0 } });
	});
});
