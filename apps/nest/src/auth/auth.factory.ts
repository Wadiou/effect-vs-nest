import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { i18n, locales } from "@better-auth/i18n";
import { account, session, user, verification } from "@repo/db";
import {
	AUTH_RATE_LIMIT_MAX,
	RATE_LIMIT_WINDOW_SECONDS,
	USER_ADDITIONAL_FIELDS,
} from "@repo/shared/auth";
import { DEFAULT_LOCALE, isValidLocale } from "@repo/shared/i18n";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";
import type { PinoLogger } from "nestjs-pino";

import type { AppConfig } from "@/config/load-config.js";
import type { DrizzleService } from "@/drizzle/drizzle.service.js";
import type { EmailsService } from "@/email/sending/emails.service.js";
import type { RateLimitService } from "@/rate-limit/rate-limit.service.js";

export interface AuthDeps {
	config: AppConfig;
	drizzle: DrizzleService;
	logger: PinoLogger;
	rateLimit: RateLimitService;
	emails: EmailsService;
}

export type Auth = ReturnType<typeof createAuth>;

export function createAuth({
	config,
	drizzle,
	logger,
	rateLimit,
	emails,
}: AuthDeps) {
	logger.setContext("BetterAuth");

	return betterAuth({
		baseURL: config.app.apiUrl,
		secret: config.auth.secret,
		trustedOrigins: [config.app.webOrigin],
		database: drizzleAdapter(drizzle.db, {
			provider: "pg",
			schema: { user, session, account, verification },
		}),
		emailAndPassword: { enabled: true },
		rateLimit: {
			window: RATE_LIMIT_WINDOW_SECONDS,
			max: AUTH_RATE_LIMIT_MAX,
			customStorage: rateLimit,
		},
		user: { additionalFields: USER_ADDITIONAL_FIELDS },
		databaseHooks: {
			user: {
				create: {
					// a new account keeps the language it signed up in
					before: async (newUser, ctx) => {
						const cookie = ctx?.headers?.get("cookie") ?? "";
						const locale = /(?:^|;\s*)LOCALE=(?<locale>[^;]+)/u.exec(cookie)
							?.groups?.locale;
						return {
							data: {
								...newUser,
								locale:
									locale !== undefined && isValidLocale(locale)
										? locale
										: DEFAULT_LOCALE,
							},
						};
					},
					after: async (created) => {
						const { locale } = created;
						await emails.send({
							type: "welcome",
							to: created.email,
							locale:
								typeof locale === "string" && isValidLocale(locale)
									? locale
									: DEFAULT_LOCALE,
							props: { name: created.name },
						});
					},
				},
			},
		},
		logger: {
			level: config.app.nodeEnv === "development" ? "debug" : "warn",
			disableColors: true,
			// Better Auth's own messages go through the same logger
			log: (level, message, ...details) => {
				logger[level]({ details }, message);
			},
		},
		// signs test users in without going through HTTP
		plugins: [
			// Better Auth's own errors, in the same languages
			i18n({
				defaultLocale: DEFAULT_LOCALE,
				translations: { en: locales.en, fr: locales.fr, ar: locales.ar },
				detection: ["session", "cookie", "header"],
				localeCookie: "LOCALE",
				userLocaleField: "locale",
			}),
			...(config.app.nodeEnv === "production" ? [] : [testUtils()]),
		],
	});
}
