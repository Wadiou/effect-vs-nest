import { Context, Effect, Layer } from "effect";

import { ProductNotFound } from "../management/products.errors.js";
import { OutOfStock } from "./stock.errors.js";
import { type StockLine, StockRepository } from "./stock.repository.js";

export class StockService extends Context.Service<StockService>()(
	"app/StockService",
	{
		make: Effect.gen(function* make() {
			const repository = yield* StockRepository;

			return {
				// takes the quantity only if enough is left, so two buyers cannot get the last one
				reserve: Effect.fn("StockService.reserve")(function* reserve(
					line: StockLine,
				) {
					const taken = yield* repository.take(line);
					if (taken) {
						return taken;
					}
					if (yield* repository.exists(line.productId)) {
						return yield* new OutOfStock();
					}
					return yield* new ProductNotFound();
				}),

				// puts the quantity of a cancelled line back
				release: repository.putBack,
			};
		}),
	},
) {
	static readonly layer = Layer.effect(StockService, StockService.make).pipe(
		Layer.provide(StockRepository.layer),
	);
}
