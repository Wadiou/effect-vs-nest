import type {
	CreateProductInput,
	ListProductsInput,
	UpdateProductInput,
} from "@repo/contract";
import { Context, Effect, Layer } from "effect";

import { ProductNotFound } from "./products.errors.js";
import { ProductsRepository } from "./products.repository.js";

export class ProductsService extends Context.Service<ProductsService>()(
	"app/ProductsService",
	{
		make: Effect.gen(function* make() {
			const repository = yield* ProductsRepository;

			// the product with this id, or a `ProductNotFound` failure
			const get = Effect.fn("ProductsService.get")(function* get(id: string) {
				const row = yield* repository.findById(id);
				if (!row) {
					return yield* new ProductNotFound();
				}
				return row;
			});

			return {
				get,

				list: Effect.fn("ProductsService.list")(function* list(
					input: ListProductsInput,
				) {
					const { rows, total } = yield* repository.list(input);
					return {
						items: rows,
						total,
						page: input.page,
						pageSize: input.pageSize,
					};
				}),

				create: Effect.fn("ProductsService.create")(function* create(
					input: CreateProductInput,
				) {
					return yield* repository.insert(input);
				}),

				// saves which file in storage is the picture
				setImageKey: Effect.fn("ProductsService.setImageKey")(
					function* setImageKey(id: string, imageKey: string) {
						const row = yield* repository.setImageKey(id, imageKey);
						if (!row) {
							return yield* new ProductNotFound();
						}
						return row;
					},
				),

				update: Effect.fn("ProductsService.update")(function* update({
					id,
					...changes
				}: UpdateProductInput) {
					// an update with nothing to set is not valid SQL
					if (Object.values(changes).every((value) => value === undefined)) {
						return yield* get(id);
					}
					const row = yield* repository.update(id, changes);
					if (!row) {
						return yield* new ProductNotFound();
					}
					return row;
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(
		ProductsService,
		ProductsService.make,
	).pipe(Layer.provide(ProductsRepository.layer));
}
