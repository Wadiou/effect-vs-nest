// Empties the dev database and fills it with demo data. Run: pnpm db:seed
import { Effect, Layer } from "effect";

import { AppConfig } from "@/platform/config/app-config.js";
import { Db } from "@/platform/db/db.js";
import { RateLimit } from "@/platform/rate-limit/rate-limit.js";

import { SeedService } from "./seed.service.js";

const seed = Effect.gen(function* seedDatabase() {
	const seeds = yield* SeedService;
	yield* seeds.run();
});

const SeedLayer = SeedService.layer.pipe(
	Layer.provide(Layer.mergeAll(AppConfig.layer, Db.layer, RateLimit)),
);

await Effect.runPromise(seed.pipe(Effect.provide(SeedLayer)));
