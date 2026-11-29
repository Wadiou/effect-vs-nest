import { NestFactory } from "@nestjs/core";
import { AuthService } from "@thallesp/nestjs-better-auth";

import { AppModule } from "@/app.module.js";
import type { Auth } from "@/auth/auth.factory.js";
import { DrizzleService } from "@/drizzle/drizzle.service.js";
import { TRUNCATE_PUBLIC_SCHEMA_SQL } from "@/drizzle/truncate-public-schema.js";
import { ProductsService } from "@/products/products.service.js";

import type { SeedContext } from "./types.js";

/** Boots the app without HTTP. `--logs` shows Nest's own logs. */
export async function bootstrap(): Promise<SeedContext> {
	const app = await NestFactory.createApplicationContext(AppModule, {
		logger: process.argv.includes("--logs") ? undefined : false,
	});
	const { db } = app.get(DrizzleService);

	return {
		auth: app.get<AuthService<Auth>>(AuthService).instance,
		db,
		products: app.get(ProductsService),
		resetDatabase: async () => {
			await db.execute(TRUNCATE_PUBLIC_SCHEMA_SQL);
		},
		close: async () => app.close(),
	};
}
