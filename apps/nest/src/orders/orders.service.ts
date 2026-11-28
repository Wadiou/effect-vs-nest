import { Injectable } from "@nestjs/common";
import type { Order } from "@repo/contract";
import { order, orderItem } from "@repo/db";
import { and, count, eq } from "drizzle-orm";

import { DrizzleService } from "@/drizzle/drizzle.service.js";
import { ProductsService } from "@/products/products.service.js";
import type { StockLine } from "@/products/products.service.js";

import { OrderNotCancellable, OrderNotFound } from "./orders.errors.js";

type OrderRow = typeof order.$inferSelect & {
	items: (typeof orderItem.$inferSelect & { product: { name: string } })[];
};

@Injectable()
export class OrdersService {
	constructor(
		private readonly drizzle: DrizzleService,
		private readonly productsService: ProductsService,
	) {}

	/** All or nothing: a failed line rolls back the stock taken for the others. */
	async create(userId: string, lines: StockLine[]) {
		const id = await this.drizzle.db.transaction(async (tx) => {
			const priced = [];
			// one lock order for every buyer, so two orders cannot deadlock
			for (const line of this.byProductId(lines)) {
				// oxlint-disable-next-line no-await-in-loop -- rows are locked one after another, in one order
				const reserved = await this.productsService.reserveStock(tx, line);
				priced.push({ ...line, unitPriceCents: reserved.priceCents });
			}
			const totalCents = priced.reduce(
				(sum, line) => sum + line.unitPriceCents * line.quantity,
				0,
			);
			const [created] = await tx
				.insert(order)
				.values({ userId, totalCents })
				.returning({ id: order.id });
			if (!created) {
				throw new Error("Insert returned no order");
			}
			await tx
				.insert(orderItem)
				.values(priced.map((line) => ({ ...line, orderId: created.id })));
			return created.id;
		});
		return this.get(userId, id);
	}

	async list(userId: string, input: { page: number; pageSize: number }) {
		const [rows, [totals]] = await Promise.all([
			this.drizzle.db.query.order.findMany({
				where: { userId },
				orderBy: { createdAt: "desc", id: "desc" },
				limit: input.pageSize,
				offset: (input.page - 1) * input.pageSize,
				with: { items: { with: { product: true } } },
			}),
			this.drizzle.db
				.select({ total: count() })
				.from(order)
				.where(eq(order.userId, userId)),
		]);
		return {
			items: rows.map((row) => this.toOrder(row)),
			total: totals?.total ?? 0,
			page: input.page,
			pageSize: input.pageSize,
		};
	}

	/** Someone else's order reads as missing. */
	async get(userId: string, id: string) {
		const row = await this.drizzle.db.query.order.findFirst({
			where: { id, userId },
			with: { items: { with: { product: true } } },
		});
		if (!row) {
			throw new OrderNotFound();
		}
		return this.toOrder(row);
	}

	/** Cancels a placed order and puts its stock back. */
	async cancel(userId: string, id: string) {
		await this.drizzle.db.transaction(async (tx) => {
			// only a placed order changes, so stock is returned once
			const [cancelled] = await tx
				.update(order)
				.set({ status: "cancelled" })
				.where(
					and(
						eq(order.id, id),
						eq(order.userId, userId),
						eq(order.status, "placed"),
					),
				)
				.returning({ id: order.id });
			if (!cancelled) {
				const existing = await tx.query.order.findFirst({
					where: { id, userId },
				});
				if (!existing) {
					throw new OrderNotFound();
				}
				throw new OrderNotCancellable();
			}
			const lines = await tx
				.select()
				.from(orderItem)
				.where(eq(orderItem.orderId, id));
			for (const line of this.byProductId(lines)) {
				// oxlint-disable-next-line no-await-in-loop -- same lock order as placing an order
				await this.productsService.releaseStock(tx, line);
			}
		});
		return this.get(userId, id);
	}

	private byProductId<T extends StockLine>(lines: T[]) {
		return lines.toSorted((a, b) => a.productId.localeCompare(b.productId));
	}

	private toOrder(row: OrderRow): Order {
		return {
			id: row.id,
			status: row.status,
			totalCents: row.totalCents,
			createdAt: row.createdAt,
			items: this.byProductId(row.items).map((item) => ({
				productId: item.productId,
				productName: item.product.name,
				quantity: item.quantity,
				unitPriceCents: item.unitPriceCents,
			})),
		};
	}
}
