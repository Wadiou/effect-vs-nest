import { sql } from "drizzle-orm";
import { Config, Context, Effect, Layer, Redacted } from "effect";

import { AppConfig } from "@/platform/config/app-config.js";
import { Db } from "@/platform/db/db.js";

import { ProductsSeedService } from "./products-seed.service.js";
import { UsersSeedService } from "./users-seed.service.js";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

// every table of the app. The migration history is in another schema, so it stays
const TRUNCATE_PUBLIC_SCHEMA = sql.raw(`
	DO $$ DECLARE
		r RECORD;
	BEGIN
		FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
			EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
		END LOOP;
	END $$;
`);

export class SeedService extends Context.Service<SeedService>()(
	"app/SeedService",
	{
		make: Effect.gen(function* make() {
			const config = yield* AppConfig;
			const db = yield* Db;
			const users = yield* UsersSeedService;
			const products = yield* ProductsSeedService;

			// the seed empties the database, so it only runs when asked, outside production,
			// on this machine
			const assertAllowed = Effect.fn("SeedService.assertAllowed")(
				function* assertAllowed() {
					const enabled = yield* Config.Boolean("SEED_ENABLED").pipe(
						Config.withDefault(false),
					);
					if (!enabled) {
						yield* Effect.die(
							new Error("Set SEED_ENABLED=true in .env to seed."),
						);
					}
					if (config.app.nodeEnv === "production") {
						yield* Effect.die(new Error("The seed never runs in production."));
					}
					const url = new URL(Redacted.value(config.database.url));
					if (!LOCAL_HOSTS.has(url.hostname)) {
						yield* Effect.die(
							new Error("The seed only runs on a database on this machine."),
						);
					}
					// without the user and password
					yield* Effect.logInfo(`Seeding ${url.host}${url.pathname}`);
				},
			);

			return {
				// empties the database, then fills it
				run: Effect.fn("SeedService.run")(function* run() {
					yield* assertAllowed();
					yield* db.execute(TRUNCATE_PUBLIC_SCHEMA);
					yield* users.seed();
					yield* products.seed();
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(SeedService, SeedService.make).pipe(
		Layer.provide([UsersSeedService.layer, ProductsSeedService.layer]),
	);
}
