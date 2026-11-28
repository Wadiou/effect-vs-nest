import { order, orderItem } from "@repo/db";
import { and, count, eq } from "drizzle-orm";
import { Context, Effect, Layer } from "effect";

import { Db } from "@/platform/db/db.js";

export class OrdersRepository extends Context.Service<OrdersRepository>()(
	"app/OrdersRepository",
	{
		make: Effect.gen(function* make() {
			const db = yield* Db;
			const withItems = { items: { with: { product: true } } } as const;

			return {
				// one page of a user's orders, newest first, and how many they have
				list: Effect.fn("OrdersRepository.list")(function* list(
					userId: string,
					input: { page: number; pageSize: number },
				) {
					const [rows, [totals]] = yield* Effect.all(
						[
							db.query.order.findMany({
								where: { userId },
								orderBy: { createdAt: "desc", id: "desc" },
								limit: input.pageSize,
								offset: (input.page - 1) * input.pageSize,
								with: withItems,
							}),
							db
								.select({ total: count() })
								.from(order)
								.where(eq(order.userId, userId)),
						],
						{ concurrency: "unbounded" },
					).pipe(Effect.orDie);
					return { rows, total: totals?.total ?? 0 };
				}),

				// only the user's own order
				findOne: Effect.fn("OrdersRepository.findOne")(function* findOne(
					userId: string,
					id: string,
				) {
					return yield* db.query.order
						.findFirst({ where: { id, userId }, with: withItems })
						.pipe(Effect.orDie);
				}),

				insert: Effect.fn("OrdersRepository.insert")(function* insert(
					userId: string,
					totalCents: number,
					lines: {
						productId: string;
						quantity: number;
						unitPriceCents: number;
					}[],
				) {
					const [created] = yield* db
						.insert(order)
						.values({ userId, totalCents })
						.returning({ id: order.id })
						.pipe(Effect.orDie);
					if (!created) {
						return yield* Effect.die(new Error("Insert returned no order"));
					}
					yield* db
						.insert(orderItem)
						.values(lines.map((line) => ({ ...line, orderId: created.id })))
						.pipe(Effect.orDie);
					return created.id;
				}),

				// changes only a placed order, so stock is returned once. False when nothing changed
				markCancelled: Effect.fn("OrdersRepository.markCancelled")(
					function* markCancelled(userId: string, id: string) {
						const [cancelled] = yield* db
							.update(order)
							.set({ status: "cancelled" })
							.where(
								and(
									eq(order.id, id),
									eq(order.userId, userId),
									eq(order.status, "placed"),
								),
							)
							.returning({ id: order.id })
							.pipe(Effect.orDie);
						return cancelled !== undefined;
					},
				),

				findLines: Effect.fn("OrdersRepository.findLines")(function* findLines(
					orderId: string,
				) {
					return yield* db
						.select()
						.from(orderItem)
						.where(eq(orderItem.orderId, orderId))
						.pipe(Effect.orDie);
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(OrdersRepository, OrdersRepository.make);
}
