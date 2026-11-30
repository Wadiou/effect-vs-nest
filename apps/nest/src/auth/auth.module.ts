import { Module } from "@nestjs/common";
import { AuthModule } from "@thallesp/nestjs-better-auth";
import { PinoLogger } from "nestjs-pino";

import type { AppConfig } from "@/config/load-config.js";
import { APP_CONFIG } from "@/di/injection-tokens.js";
import { DrizzleService } from "@/drizzle/drizzle.service.js";
import { EmailsService } from "@/email/sending/emails.service.js";
import { RateLimitService } from "@/rate-limit/rate-limit.service.js";

import { createAuth } from "./auth.factory.js";

// also adds a global guard: every route needs a session unless it allows anonymous
@Module({
	imports: [
		AuthModule.forRootAsync({
			isGlobal: true,
			inject: [
				DrizzleService,
				APP_CONFIG,
				PinoLogger,
				RateLimitService,
				EmailsService,
			],
			useFactory: (
				drizzle: DrizzleService,
				config: AppConfig,
				logger: PinoLogger,
				rateLimit: RateLimitService,
				emails: EmailsService,
			) => ({
				auth: createAuth({ drizzle, config, logger, rateLimit, emails }),
			}),
		}),
	],
	exports: [AuthModule],
})
export class BetterAuthModule {}
