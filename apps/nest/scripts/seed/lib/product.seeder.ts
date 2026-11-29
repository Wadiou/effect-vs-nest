import { SEED_PRODUCTS } from "@repo/fixtures";

import type { SeedContext } from "../types.js";
import { Seeder } from "./seeder.base.js";

export class ProductSeeder extends Seeder {
	readonly name = "products";

	/** The shop lists the newest first, so the last one goes in first. */
	async run({ products }: SeedContext) {
		for (const product of SEED_PRODUCTS.toReversed()) {
			// oxlint-disable-next-line eslint/no-await-in-loop -- created one by one, which sets their order
			await products.create(product);
		}
		return { products: SEED_PRODUCTS.length };
	}
}
