import { Inject, Injectable } from "@nestjs/common";
import type { OnModuleInit } from "@nestjs/common";
import type { relations } from "@repo/db";
import { sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";

import { DRIZZLE } from "@/di/injection-tokens.js";

export type DrizzleTransaction = Parameters<
	Parameters<NodePgDatabase<typeof relations>["transaction"]>[0]
>[0];

@Injectable()
export class DrizzleService implements OnModuleInit {
	constructor(
		@Inject(DRIZZLE) public readonly db: NodePgDatabase<typeof relations>,
	) {}

	/** Fails the start when the database cannot be reached. */
	async onModuleInit() {
		try {
			await this.db.execute(sql`SELECT 1`);
		} catch (error) {
			throw new Error("Database unreachable at startup. Is Postgres running?", {
				cause: error,
			});
		}
	}
}
