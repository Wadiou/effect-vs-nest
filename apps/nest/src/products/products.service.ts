import { Injectable } from "@nestjs/common";
import type {
	CreateProductInput,
	ListProductsInput,
	Product,
	UpdateProductInput,
} from "@repo/contract";
import { product } from "@repo/db";
import { and, count, desc, eq, gte, ilike, sql } from "drizzle-orm";

import { DrizzleService } from "@/drizzle/drizzle.service.js";
import type { DrizzleTransaction } from "@/drizzle/drizzle.service.js";

import { OutOfStock, ProductNotFound } from "./products.errors.js";

export interface StockLine {
	productId: string;
	quantity: number;
}

@Injectable()
export class ProductsService {
	constructor(private readonly drizzle: DrizzleService) {}

	/** A page of products, newest first, optionally filtered by name. */
	async list(input: ListProductsInput) {
		const where =
			input.search !== undefined && input.search !== ""
				? ilike(product.name, `%${this.escapeLike(input.search)}%`)
				: undefined;
		const [rows, [totals]] = await Promise.all([
			this.drizzle.db
				.select()
				.from(product)
				.where(where)
				.orderBy(desc(product.createdAt), desc(product.id))
				.limit(input.pageSize)
				.offset((input.page - 1) * input.pageSize),
			this.drizzle.db.select({ total: count() }).from(product).where(where),
		]);
		return {
			items: rows.map((row) => this.toProduct(row)),
			total: totals?.total ?? 0,
			page: input.page,
			pageSize: input.pageSize,
		};
	}

	async get(id: string) {
		const [row] = await this.drizzle.db
			.select()
			.from(product)
			.where(eq(product.id, id))
			.limit(1);
		if (!row) {
			throw new ProductNotFound();
		}
		return this.toProduct(row);
	}

	async create(input: CreateProductInput) {
		const [row] = await this.drizzle.db
			.insert(product)
			.values(input)
			.returning();
		if (!row) {
			throw new Error("Insert returned no product");
		}
		return this.toProduct(row);
	}

	async update({ id, ...changes }: UpdateProductInput) {
		// an update with nothing to set is not valid SQL
		if (Object.values(changes).every((value) => value === undefined)) {
			return this.get(id);
		}
		const [row] = await this.drizzle.db
			.update(product)
			.set(changes)
			.where(eq(product.id, id))
			.returning();
		if (!row) {
			throw new ProductNotFound();
		}
		return this.toProduct(row);
	}

	/** Saves which file in storage is the picture. */
	async setImageKey(id: string, imageKey: string) {
		const [row] = await this.drizzle.db
			.update(product)
			.set({ imageKey })
			.where(eq(product.id, id))
			.returning();
		if (!row) {
			throw new ProductNotFound();
		}
		return this.toProduct(row);
	}

	/** Takes the quantity only if enough is left, so two buyers cannot get the last one. */
	async reserveStock(tx: DrizzleTransaction, line: StockLine) {
		const [reserved] = await tx
			.update(product)
			.set({ stock: sql`${product.stock} - ${line.quantity}` })
			.where(
				and(eq(product.id, line.productId), gte(product.stock, line.quantity)),
			)
			.returning({ priceCents: product.priceCents });
		if (reserved) {
			return reserved;
		}

		const [row] = await tx
			.select({ id: product.id })
			.from(product)
			.where(eq(product.id, line.productId));
		if (!row) {
			throw new ProductNotFound();
		}
		throw new OutOfStock();
	}

	/** Puts the quantity of a cancelled line back. */
	async releaseStock(tx: DrizzleTransaction, line: StockLine) {
		await tx
			.update(product)
			.set({ stock: sql`${product.stock} + ${line.quantity}` })
			.where(eq(product.id, line.productId));
	}

	private escapeLike(text: string) {
		return text.replaceAll(/[\\%_]/gu, String.raw`\$&`);
	}

	private toProduct(row: typeof product.$inferSelect): Product {
		return row;
	}
}
