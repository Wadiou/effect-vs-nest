import { product } from "@repo/db";
import { and, eq, gte, sql } from "drizzle-orm";
import { Context, Effect, Layer } from "effect";

import { Db } from "@/platform/db/db.js";

export interface StockLine {
	productId: string;
	quantity: number;
}

export class StockRepository extends Context.Service<StockRepository>()(
	"app/StockRepository",
	{
		make: Effect.gen(function* make() {
			const db = yield* Db;

			return {
				// takes the quantity only if enough is left. Undefined when it could not
				take: Effect.fn("StockRepository.take")(function* take(
					line: StockLine,
				) {
					const [taken] = yield* db
						.update(product)
						.set({ stock: sql`${product.stock} - ${line.quantity}` })
						.where(
							and(
								eq(product.id, line.productId),
								gte(product.stock, line.quantity),
							),
						)
						.returning({ priceCents: product.priceCents })
						.pipe(Effect.orDie);
					return taken;
				}),

				exists: Effect.fn("StockRepository.exists")(function* exists(
					productId: string,
				) {
					const [row] = yield* db
						.select({ id: product.id })
						.from(product)
						.where(eq(product.id, productId))
						.pipe(Effect.orDie);
					return row !== undefined;
				}),

				putBack: Effect.fn("StockRepository.putBack")(function* putBack(
					line: StockLine,
				) {
					yield* db
						.update(product)
						.set({ stock: sql`${product.stock} + ${line.quantity}` })
						.where(eq(product.id, line.productId))
						.pipe(Effect.orDie);
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(StockRepository, StockRepository.make);
}
