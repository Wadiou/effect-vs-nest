import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { account, session, user, verification } from "@repo/db";
import { betterAuth } from "better-auth";
import { testUtils } from "better-auth/plugins";
import type { PinoLogger } from "nestjs-pino";

import type { AppConfig } from "@/config/load-config.js";
import type { DrizzleService } from "@/drizzle/drizzle.service.js";

export interface AuthDeps {
	config: AppConfig;
	drizzle: DrizzleService;
	logger: PinoLogger;
}

export type Auth = ReturnType<typeof createAuth>;

export function createAuth({ config, drizzle, logger }: AuthDeps) {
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
		user: {
			additionalFields: {
				// input: false, so nobody can sign up as an admin
				role: { type: "string", input: false, defaultValue: "customer" },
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
		plugins: config.app.nodeEnv === "production" ? [] : [testUtils()],
	});
}
