import { Global, Inject, Logger, Module } from "@nestjs/common";
import type { OnApplicationShutdown } from "@nestjs/common";
import { relations } from "@repo/db";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import type { AppConfig } from "@/config/load-config.js";
import { APP_CONFIG, DRIZZLE, PG_POOL } from "@/di/injection-tokens.js";

import { DRIZZLE_CONFIG } from "./drizzle.config.js";
import { DrizzleService } from "./drizzle.service.js";

@Global()
@Module({
	providers: [
		{
			provide: PG_POOL,
			inject: [APP_CONFIG],
			useFactory: (config: AppConfig) => {
				const pool = new Pool({
					connectionString: config.database.url,
					connectionTimeoutMillis: DRIZZLE_CONFIG.POOL.CONNECTION_TIMEOUT_MS,
					idleTimeoutMillis: DRIZZLE_CONFIG.POOL.IDLE_TIMEOUT_MS,
					max: DRIZZLE_CONFIG.POOL.MAX,
					statement_timeout: DRIZZLE_CONFIG.POOL.STATEMENT_TIMEOUT_MS,
				});
				// without a listener, a dropped idle connection stops the process
				pool.on("error", (error) => {
					new Logger("DrizzleModule").error(error, "Unexpected pg pool error");
				});
				return pool;
			},
		},
		{
			provide: DRIZZLE,
			inject: [PG_POOL],
			useFactory: (pool: Pool) => drizzle({ client: pool, relations }),
		},
		DrizzleService,
	],
	exports: [DrizzleService],
})
export class DrizzleModule implements OnApplicationShutdown {
	constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

	async onApplicationShutdown() {
		await this.pool.end();
	}
}
