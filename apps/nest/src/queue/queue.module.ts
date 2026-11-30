import { BullModule } from "@nestjs/bullmq";
import { Global, Module } from "@nestjs/common";

import type { AppConfig } from "@/config/load-config.js";
import { APP_CONFIG } from "@/di/injection-tokens.js";

@Global()
@Module({
	imports: [
		BullModule.forRootAsync({
			inject: [APP_CONFIG],
			useFactory: (config: AppConfig) => ({
				connection: {
					url: config.redis.url,
					// BullMQ's workers need this
					maxRetriesPerRequest: null,
					// adding a job fails at once while Redis is away, instead of waiting for it
					enableOfflineQueue: false,
				},
			}),
		}),
	],
	exports: [BullModule],
})
export class QueueModule {}
