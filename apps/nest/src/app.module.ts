import { Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { GLOBAL_THROTTLE } from "@repo/shared/auth";
import { DEFAULT_LOCALE } from "@repo/shared/i18n";
import {
	AcceptLanguageResolver,
	CookieResolver,
	I18nModule,
} from "nestjs-i18n";
import { LoggerModule } from "nestjs-pino";

import { BetterAuthModule } from "@/auth/auth.module.js";
import { GuardErrorFilter } from "@/common/filters/guard-error.filter.js";
import { I18nTsLoader } from "@/common/i18n/i18n-ts.loader.js";
import { UserSessionLocaleResolver } from "@/common/i18n/user-session-locale.resolver.js";
import { AppConfigModule } from "@/config/app-config.module.js";
import type { AppConfig } from "@/config/load-config.js";
import {
	createPinoHttpOptions,
	isProductionLogging,
} from "@/config/pino-http.config.js";
import { APP_CONFIG } from "@/di/injection-tokens.js";
import { DrizzleModule } from "@/drizzle/drizzle.module.js";
import { EmailModule } from "@/email/email.module.js";
import { OrdersModule } from "@/orders/orders.module.js";
import { OrpcModule } from "@/orpc/orpc.module.js";
import { ProductsModule } from "@/products/products.module.js";
import { QueueModule } from "@/queue/queue.module.js";
import { RateLimitModule } from "@/rate-limit/rate-limit.module.js";
import { RateLimitService } from "@/rate-limit/rate-limit.service.js";
import { RedisModule } from "@/redis/redis.module.js";
import { TelemetryModule } from "@/telemetry/telemetry.module.js";

import { AppController } from "./app.controller.js";

@Module({
	imports: [
		TelemetryModule,
		AppConfigModule,
		// the user's saved language first, then the cookie, then the browser's header
		I18nModule.forRoot({
			fallbackLanguage: DEFAULT_LOCALE,
			loader: I18nTsLoader,
			loaderOptions: {},
			resolvers: [
				UserSessionLocaleResolver,
				new CookieResolver(["LOCALE"]),
				AcceptLanguageResolver,
			],
		}),
		LoggerModule.forRootAsync({
			inject: [APP_CONFIG],
			useFactory: (config: AppConfig) => ({
				pinoHttp: createPinoHttpOptions({
					isProduction: isProductionLogging(config),
				}),
			}),
		}),
		DrizzleModule,
		RedisModule,
		QueueModule,
		EmailModule,
		RateLimitModule,
		ThrottlerModule.forRootAsync({
			inject: [RateLimitService],
			useFactory: (storage: RateLimitService) => ({
				throttlers: [
					{ ttl: GLOBAL_THROTTLE.ttlMs, limit: GLOBAL_THROTTLE.limit },
				],
				storage,
			}),
		}),
		OrpcModule,
		BetterAuthModule,
		ProductsModule,
		OrdersModule,
	],
	controllers: [AppController],
	providers: [
		// counts before the auth guard asks for a session
		{ provide: APP_GUARD, useClass: ThrottlerGuard },
		{ provide: APP_FILTER, useClass: GuardErrorFilter },
	],
})
export class AppModule {}
