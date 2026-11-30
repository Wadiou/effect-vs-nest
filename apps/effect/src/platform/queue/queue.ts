import { type ConnectionOptions, Queue, type QueueOptions } from "bullmq";
import { Config, Effect, Redacted } from "effect";

import { redisConfig } from "@/platform/config/env/redis.config.js";

// the Redis connection of every queue and worker. BullMQ needs `maxRetriesPerRequest: null`
export const queueConnection = redisConfig.url.pipe(
	Config.map((url): ConnectionOptions => ({
		url: Redacted.value(url),
		maxRetriesPerRequest: null,
	})),
);

// opens a BullMQ queue, and closes it when the app stops. Adding a job fails at once while Redis is
// away, instead of waiting for it
export const openQueue = (
	name: string,
	options?: Omit<QueueOptions, "connection">,
) =>
	// `acquireRelease`: the first function opens, the second one runs on shutdown
	Effect.acquireRelease(
		Effect.gen(function* open() {
			const connection = yield* queueConnection;
			const queue = new Queue(name, {
				...options,
				connection: { ...connection, enableOfflineQueue: false },
			});
			const run = Effect.runPromiseWith(yield* Effect.context());
			// an "error" event, like a lost connection, goes to the app's logs
			queue.on("error", (error) => {
				void run(Effect.logError(`Queue ${name} error`, error));
			});
			return queue;
		}),
		(queue) => Effect.promise(async () => queue.close()),
	);
