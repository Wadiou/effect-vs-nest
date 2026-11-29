import type {
	CreateProductInput,
	ListProductsInput,
	UpdateProductInput,
} from "@repo/contract";
import { product } from "@repo/db";
import { count, desc, eq, ilike } from "drizzle-orm";
import { Context, Effect, Layer } from "effect";

import { Db } from "@/platform/db/db.js";

// `%`, `_` and `\` in the search match themselves
const nameContains = (search: string | undefined) =>
	search === undefined || search === ""
		? undefined
		: ilike(
				product.name,
				`%${search.replaceAll(/[\\%_]/gu, String.raw`\$&`)}%`,
			);

export class ProductsRepository extends Context.Service<ProductsRepository>()(
	"app/ProductsRepository",
	{
		make: Effect.gen(function* make() {
			const db = yield* Db;

			return {
				// one page, newest first, and how many match in total
				// `fn`: a function written with `yield*` that also gets its own trace span
				list: Effect.fn("ProductsRepository.list")(function* list(
					input: ListProductsInput,
				) {
					const where = nameContains(input.search);
					// `all`: runs both queries at the same time. `orDie`: a failed query is a bug
					const [rows, [totals]] = yield* Effect.all(
						[
							db
								.select()
								.from(product)
								.where(where)
								.orderBy(desc(product.createdAt), desc(product.id))
								.limit(input.pageSize)
								.offset((input.page - 1) * input.pageSize),
							db.select({ total: count() }).from(product).where(where),
						],
						{ concurrency: "unbounded" },
					).pipe(Effect.orDie);
					return { rows, total: totals?.total ?? 0 };
				}),

				findById: Effect.fn("ProductsRepository.findById")(function* findById(
					id: string,
				) {
					const [row] = yield* db
						.select()
						.from(product)
						.where(eq(product.id, id))
						.limit(1)
						.pipe(Effect.orDie);
					return row;
				}),

				insert: Effect.fn("ProductsRepository.insert")(function* insert(
					input: CreateProductInput,
				) {
					const [row] = yield* db
						.insert(product)
						.values(input)
						.returning()
						.pipe(Effect.orDie);
					// an insert always returns its row, so none is a bug
					if (!row) {
						return yield* Effect.die(new Error("Insert returned no product"));
					}
					return row;
				}),

				setImageKey: Effect.fn("ProductsRepository.setImageKey")(
					function* setImageKey(id: string, imageKey: string) {
						const [row] = yield* db
							.update(product)
							.set({ imageKey })
							.where(eq(product.id, id))
							.returning()
							.pipe(Effect.orDie);
						return row;
					},
				),

				update: Effect.fn("ProductsRepository.update")(function* update(
					id: string,
					changes: Omit<UpdateProductInput, "id">,
				) {
					const [row] = yield* db
						.update(product)
						.set(changes)
						.where(eq(product.id, id))
						.returning()
						.pipe(Effect.orDie);
					return row;
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(
		ProductsRepository,
		ProductsRepository.make,
	);
}
