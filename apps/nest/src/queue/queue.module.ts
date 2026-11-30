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
				// BullMQ needs `maxRetriesPerRequest: null`
				connection: { url: config.redis.url, maxRetriesPerRequest: null },
			}),
		}),
	],
	exports: [BullModule],
})
export class QueueModule {}
