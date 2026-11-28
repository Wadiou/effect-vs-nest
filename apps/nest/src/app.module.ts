import { Module } from "@nestjs/common";
import { APP_FILTER } from "@nestjs/core";
import { DEFAULT_LOCALE } from "@repo/shared/i18n";
import {
	AcceptLanguageResolver,
	CookieResolver,
	I18nModule,
} from "nestjs-i18n";
import { LoggerModule } from "nestjs-pino";

import { BetterAuthModule } from "@/auth/auth.module.js";
import { AuthErrorFilter } from "@/common/filters/auth-error.filter.js";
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
import { OrdersModule } from "@/orders/orders.module.js";
import { OrpcModule } from "@/orpc/orpc.module.js";
import { ProductsModule } from "@/products/products.module.js";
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
		OrpcModule,
		BetterAuthModule,
		ProductsModule,
		OrdersModule,
	],
	controllers: [AppController],
	providers: [{ provide: APP_FILTER, useClass: AuthErrorFilter }],
})
export class AppModule {}
