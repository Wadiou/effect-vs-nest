import type { Auth } from "@/auth/auth.factory.js";
import type { DrizzleService } from "@/drizzle/drizzle.service.js";
import type { ProductsService } from "@/products/products.service.js";

export interface SeedContext {
	auth: Auth;
	db: DrizzleService["db"];
	products: ProductsService;
	/** Empties every table of the public schema. */
	resetDatabase: () => Promise<void>;
	close: () => Promise<void>;
}
