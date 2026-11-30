import { BunRedis } from "@effect/platform-bun";
import { Config, Effect, Layer, Redacted } from "effect";

import { redisConfig } from "@/platform/config/env/redis.config.js";

// the Redis client, from REDIS_URL, so a missing one stops the boot
const Client = BunRedis.layerConfig({
	url: redisConfig.url.pipe(Config.map((url) => Redacted.value(url))),
	// a command fails at once while Redis is away, instead of waiting for it to come back
	enableOfflineQueue: Config.succeed(false),
	// never stop reconnecting (Bun gives up after ~30s by default, and has no "unlimited")
	maxRetries: Config.succeed(4_294_967_295),
});

// connects at startup, since without the offline queue an early command would fail
const Connect = Layer.effectDiscard(
	Effect.gen(function* connect() {
		const redis = yield* BunRedis.BunRedis;
		// with Redis down the app still starts
		yield* redis
			.use(async (client) => client.connect())
			.pipe(Effect.timeout("2 seconds"), Effect.ignore);
	}),
);

// Bun's Redis client
export const Redis = Connect.pipe(Layer.provideMerge(Client));
