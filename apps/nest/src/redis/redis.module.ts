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
			useFactory: (config: AppConfig) => {
				// a command fails fast when Redis is away, instead of holding its request
				const client = new Redis(config.redis.url, { maxRetriesPerRequest: 2 });
				// without a listener, a lost connection is printed as unhandled
				client.on("error", (error) => {
					new Logger("RedisModule").warn(
						`Redis connection error: ${error.message}`,
					);
				});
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
