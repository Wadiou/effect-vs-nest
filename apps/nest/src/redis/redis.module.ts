import { Global, Inject, Logger, Module } from "@nestjs/common";
import type { OnApplicationShutdown } from "@nestjs/common";
import { Redis } from "ioredis";

import type { AppConfig } from "@/config/load-config.js";
import { APP_CONFIG, REDIS_CLIENT } from "@/di/injection-tokens.js";

@Global()
@Module({
	providers: [
		{
			provide: REDIS_CLIENT,
			inject: [APP_CONFIG],
			useFactory: async (config: AppConfig) => {
				const client = new Redis(config.redis.url, {
					maxRetriesPerRequest: 2,
					// a command fails at once while Redis is away, instead of holding its request
					enableOfflineQueue: false,
					lazyConnect: true,
				});
				// without a listener, a lost connection is printed as unhandled
				client.on("error", (error) => {
					new Logger("RedisModule").warn(
						`Redis connection error: ${error.message}`,
					);
				});
				// connects at startup, since without the offline queue an early command would fail.
				// With Redis down the app still starts, and the client keeps trying
				await Promise.allSettled([client.connect()]);
				return client;
			},
		},
	],
	exports: [REDIS_CLIENT],
})
export class RedisModule implements OnApplicationShutdown {
	constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

	async onApplicationShutdown() {
		await this.redis.quit();
	}
}
