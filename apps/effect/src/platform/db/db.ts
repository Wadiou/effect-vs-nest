import { PgClient } from "@effect/sql-pg";
import { relations } from "@repo/db";
import * as PgDrizzle from "drizzle-orm/effect-postgres";
import { Context, Layer } from "effect";

import { databaseConfig } from "@/platform/config/env/database.config.js";

// the Drizzle database: queries are Effects and a transaction rolls back on failure by itself
export class Db extends Context.Service<
	Db,
	PgDrizzle.EffectPgDatabase<typeof relations>
>()("app/Db") {
	static readonly layer = Layer.effect(
		Db,
		PgDrizzle.makeWithDefaults({ relations }),
	).pipe(Layer.provide(PgClient.layerConfig(databaseConfig)));
}
