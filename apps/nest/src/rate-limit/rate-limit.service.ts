import { Inject, Injectable, Logger } from "@nestjs/common";
import type { ThrottlerStorage } from "@nestjs/throttler";
import type { Redis } from "ioredis";
import { z } from "zod";

import { REDIS_CLIENT } from "@/di/injection-tokens.js";

type ThrottlerStorageRecord = Awaited<
	ReturnType<ThrottlerStorage["increment"]>
>;

/** Counts requests in Redis so every replica shares one count. Used by the throttler and Better Auth. */
@Injectable()
export class RateLimitService implements ThrottlerStorage {
	// Runs as one step in Redis, so two replicas cannot both see an empty key.
	// KEYS[1] is the counter, ARGV[1] the window in ms. Returns { hits, ms left }.
	private static readonly HIT_SCRIPT = `
		local hits = redis.call("incr", KEYS[1])
		-- only the first hit starts the window, so later hits do not push its end forward
		if hits == 1 then
			redis.call("pexpire", KEYS[1], ARGV[1])
		end
		return { hits, redis.call("pttl", KEYS[1]) }
	`;

	private readonly logger = new Logger(RateLimitService.name);

	constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

	/** The Nest throttler calls this on every request. */
	async increment(
		key: string,
		ttl: number,
		limit: number,
		_blockDuration: number,
		throttlerName: string,
	): Promise<ThrottlerStorageRecord> {
		// the prefix keeps these keys apart from Better Auth's
		const { hits, secondsLeft } = await this.hit(
			`throttler:${throttlerName}:${key}`,
			ttl,
		);
		// with a limit of N, request N is allowed and N + 1 is blocked
		const isBlocked = hits > limit;
		return {
			totalHits: hits,
			timeToExpire: secondsLeft,
			isBlocked,
			// a blocked key waits for the rest of its window, which is the Retry-After
			timeToBlockExpire: isBlocked ? secondsLeft : 0,
		};
	}

	/** Better Auth calls this on its routes. `rule.window` is in seconds. */
	async consume(
		key: string,
		rule: { window: number; max: number },
	): Promise<{ allowed: boolean; retryAfter: number | null }> {
		const { hits, secondsLeft } = await this.hit(
			`auth-rate-limit:${key}`,
			rule.window * 1000,
		);
		return hits <= rule.max
			? { allowed: true, retryAfter: null }
			: { allowed: false, retryAfter: secondsLeft };
	}

	/** Counts one request, and returns the hits in its window and the seconds left. */
	private async hit(
		key: string,
		windowMs: number,
	): Promise<{ hits: number; secondsLeft: number }> {
		try {
			const [hits, msLeft] = z
				.tuple([z.number(), z.number()])
				.parse(
					await this.redis.eval(RateLimitService.HIT_SCRIPT, 1, key, windowMs),
				);
			// Retry-After is in whole seconds, and 0 would send the client back into the same window
			return { hits, secondsLeft: Math.max(1, Math.ceil(msLeft / 1000)) };
		} catch (error) {
			this.logger.warn(`Request not counted, Redis failed: ${String(error)}`);
			// fail open: a Redis outage must not take the API down, so one hit is allowed
			return { hits: 1, secondsLeft: 1 };
		}
	}
}
