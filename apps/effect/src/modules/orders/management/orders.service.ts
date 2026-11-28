import { Context, Effect, Layer } from "effect";

import { StockService } from "@/modules/products/stock/stock.service.js";
import { makeTransaction } from "@/platform/db/transaction.js";

import { byProductId, toOrder } from "./order-view.js";
import { OrderNotCancellable, OrderNotFound } from "./orders.errors.js";
import { OrdersRepository } from "./orders.repository.js";

export class OrdersService extends Context.Service<OrdersService>()(
	"app/OrdersService",
	{
		make: Effect.gen(function* make() {
			const repository = yield* OrdersRepository;
			const stock = yield* StockService;
			const transaction = yield* makeTransaction;

			// someone else's order reads as missing
			const get = Effect.fn("OrdersService.get")(function* get(
				userId: string,
				id: string,
			) {
				const row = yield* repository.findOne(userId, id);
				if (!row) {
					return yield* new OrderNotFound();
				}
				return toOrder(row);
			});

			return {
				get,

				list: Effect.fn("OrdersService.list")(function* list(
					userId: string,
					input: { page: number; pageSize: number },
				) {
					const { rows, total } = yield* repository.list(userId, input);
					return {
						items: rows.map(toOrder),
						total,
						page: input.page,
						pageSize: input.pageSize,
					};
				}),

				// all or nothing: a failed line rolls back the stock taken for the others
				create: Effect.fn("OrdersService.create")(function* create(
					userId: string,
					lines: { productId: string; quantity: number }[],
				) {
					const id = yield* transaction(
						Effect.gen(function* place() {
							// `forEach`: one line after another, so rows are locked in one order
							const priced = yield* Effect.forEach(byProductId(lines), (line) =>
								stock
									.reserve(line)
									// `map`: adds the price paid to the line
									.pipe(
										Effect.map(({ priceCents }) => ({
											...line,
											unitPriceCents: priceCents,
										})),
									),
							);
							const totalCents = priced.reduce(
								(sum, line) => sum + line.unitPriceCents * line.quantity,
								0,
							);
							return yield* repository.insert(userId, totalCents, priced);
						}),
					);
					return yield* get(userId, id);
				}),

				// cancels a placed order and puts its stock back
				cancel: Effect.fn("OrdersService.cancel")(function* cancel(
					userId: string,
					id: string,
				) {
					yield* transaction(
						Effect.gen(function* cancelOrder() {
							if (yield* repository.markCancelled(userId, id)) {
								const lines = yield* repository.findLines(id);
								return yield* Effect.forEach(
									byProductId(lines),
									stock.release,
									{ discard: true },
								);
							}
							// missing, or not placed anymore
							yield* get(userId, id);
							return yield* new OrderNotCancellable();
						}),
					);
					return yield* get(userId, id);
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(OrdersService, OrdersService.make).pipe(
		Layer.provide([OrdersRepository.layer, StockService.layer]),
	);
}
