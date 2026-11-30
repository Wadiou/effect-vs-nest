import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { i18n, locales } from "@better-auth/i18n";
import { account, relations, session, user, verification } from "@repo/db";
import {
	AUTH_RATE_LIMIT_MAX,
	RATE_LIMIT_WINDOW_SECONDS,
	USER_ADDITIONAL_FIELDS,
} from "@repo/shared/auth";
import { DEFAULT_LOCALE, isValidLocale } from "@repo/shared/i18n";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";
import { drizzle } from "drizzle-orm/node-postgres";
import { Context, Duration, Effect, Layer, Redacted } from "effect";
import type { RateLimiter } from "effect/persistence";
import { Pool } from "pg";

import { localeFromCookie } from "@/http/i18n/locale.js";
import { EmailsService } from "@/modules/email/sending/emails.service.js";
import { AppConfig } from "@/platform/config/app-config.js";
import { countHit } from "@/platform/rate-limit/rate-limit.js";

import { authRequestSpan } from "./request-span.js";

// how each level of Better Auth's logger is written to the app's logs
const LOG = {
	debug: Effect.logDebug,
	info: Effect.logInfo,
	success: Effect.logInfo,
	warn: Effect.logWarning,
	error: Effect.logError,
};

const createAuth = ({
	config,
	pool,
	services,
	emails,
}: {
	readonly config: AppConfig["Service"];
	readonly pool: Pool;
	readonly services: Context.Context<RateLimiter.RateLimiter>;
	readonly emails: EmailsService["Service"];
}) => {
	const { app } = config;
	// runs an effect from inside Better Auth, under the span of the request when there is one
	const run = async <A>(
		effect: Effect.Effect<A, never, RateLimiter.RateLimiter>,
	) => {
		const span = authRequestSpan.getStore();
		return Effect.runPromiseWith(services)(
			span ? Effect.withParentSpan(effect, span) : effect,
		);
	};

	return betterAuth({
		baseURL: `http://localhost:${app.port}`,
		secret: Redacted.value(config.auth.secret),
		trustedOrigins: [app.webOrigin],
		database: drizzleAdapter(drizzle({ client: pool, relations }), {
			provider: "pg",
			schema: { user, session, account, verification },
		}),
		emailAndPassword: { enabled: true },
		rateLimit: {
			// said here: Better Auth's default reads NODE_ENV once, when it is imported
			enabled: app.nodeEnv === "production",
			window: RATE_LIMIT_WINDOW_SECONDS,
			max: AUTH_RATE_LIMIT_MAX,
			customStorage: {
				consume: async (key: string, rule: { window: number; max: number }) =>
					run(
						countHit({
							// apart from the counts of the procedures
							key: `auth:${key}`,
							limit: rule.max,
							window: Duration.seconds(rule.window),
						}).pipe(
							// the shape Better Auth expects back
							Effect.map((retryAfter) => ({
								allowed: retryAfter === undefined,
								retryAfter: retryAfter ?? null,
							})),
						),
					),
			},
		},
		user: { additionalFields: USER_ADDITIONAL_FIELDS },
		databaseHooks: {
			user: {
				create: {
					// a new account keeps the language it signed up in
					before: async (newUser, context) => ({
						data: {
							...newUser,
							locale:
								localeFromCookie(context?.headers ?? new Headers()) ??
								DEFAULT_LOCALE,
						},
					}),
					after: async (created) => {
						const { locale } = created;
						await run(
							emails.send({
								type: "welcome",
								to: created.email,
								locale:
									typeof locale === "string" && isValidLocale(locale)
										? locale
										: DEFAULT_LOCALE,
								props: { name: created.name },
							}),
						);
					},
				},
			},
		},
		logger: {
			level: app.nodeEnv === "development" ? "debug" : "warn",
			disableColors: true,
			log: (level, message, ...details) => {
				void run(LOG[level](message).pipe(Effect.annotateLogs({ details })));
			},
		},
		plugins: [
			// Better Auth's own errors, in the same languages
			i18n({
				defaultLocale: DEFAULT_LOCALE,
				translations: { en: locales.en, fr: locales.fr, ar: locales.ar },
				detection: ["session", "cookie", "header"],
				localeCookie: "LOCALE",
				userLocaleField: "locale",
			}),
			// signs test users in without going through HTTP
			...(app.nodeEnv === "production" ? [] : [testUtils()]),
		],
	});
};

export type Auth = ReturnType<typeof createAuth>;

// Better Auth needs a Promise Drizzle, so it has its own pool, closed when the app stops
export class BetterAuth extends Context.Service<BetterAuth, Auth>()(
	"app/BetterAuth",
) {
	static readonly layer = Layer.effect(
		BetterAuth,
		Effect.gen(function* layer() {
			const config = yield* AppConfig;
			// `acquireRelease`: opens the pool, and says how to close it
			const pool = yield* Effect.acquireRelease(
				Effect.sync(
					() =>
						new Pool({
							connectionString: Redacted.value(config.database.url),
						}),
				),
				(created) => Effect.promise(async () => created.end()),
			);
			return createAuth({
				config,
				pool,
				// the loggers and the limiter the callbacks run with
				services: yield* Effect.context<RateLimiter.RateLimiter>(),
				emails: yield* EmailsService,
			});
		}),
	).pipe(Layer.provide(EmailsService.layer));
}
