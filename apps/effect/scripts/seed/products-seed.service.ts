import { SEED_PRODUCTS } from "@repo/fixtures";
import { Context, Effect, Layer } from "effect";

import { ProductsService } from "@/modules/products/management/products.service.js";

export class ProductsSeedService extends Context.Service<ProductsSeedService>()(
	"app/ProductsSeedService",
	{
		make: Effect.gen(function* make() {
			const products = yield* ProductsService;

			return {
				// the shop lists the newest first, so the last one goes in first
				seed: Effect.fn("ProductsSeedService.seed")(function* seed() {
					yield* Effect.forEach(SEED_PRODUCTS.toReversed(), products.create, {
						discard: true,
					});
					yield* Effect.logInfo(`Seeded ${SEED_PRODUCTS.length} products`);
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(
		ProductsSeedService,
		ProductsSeedService.make,
	).pipe(Layer.provide(ProductsService.layer));
}
