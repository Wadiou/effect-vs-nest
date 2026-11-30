import { Duration, Effect, Layer } from "effect";
import { RateLimiter } from "effect/persistence";

import { Redis } from "@/platform/redis/redis.js";

// counts requests in Redis, so every replica shares one count
export const RateLimit = RateLimiter.layer.pipe(
	Layer.provide(RateLimiter.layerStoreRedis({ prefix: "throttler:" })),
	Layer.provide(Redis),
);

/**
 * Counts one request against a limit and gives the seconds to wait once it is used up, else
 * `undefined`. A Redis failure also lets it go on, so an outage does not stop the API.
 */
export const countHit = Effect.fn("RateLimit.countHit")(
	function* countHit(hit: {
		readonly key: string;
		readonly limit: number;
		readonly window: Duration.Input;
	}) {
		const limiter = yield* RateLimiter.RateLimiter;

		// `onExceeded: "fail"`: over the limit it fails at once, instead of holding the request
		return yield* limiter.consume({ ...hit, onExceeded: "fail" }).pipe(
			// under the limit: nothing to wait for
			Effect.as(undefined),
			// the limiter fails for two reasons: the limit is used up, or Redis did not answer
			Effect.catchTag("RateLimiterError", (error) => {
				if (error.reason._tag === "RateLimitExceeded") {
					// whole seconds, rounded up, and never 0, which would mean "retry right now"
					const seconds = Duration.toSeconds(error.reason.retryAfter);
					return Effect.succeed(Math.max(1, Math.ceil(seconds)));
				}
				return Effect.logWarning(
					"Request not counted, Redis failed",
					error,
				).pipe(Effect.as(undefined));
			}),
		);
	},
);
