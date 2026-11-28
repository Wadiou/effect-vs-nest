import { z } from "zod";

export const appConfigSchema = z
	.object({
		NEST_PORT: z.coerce.number().int().positive().default(4001),
		WEB_ORIGIN: z.url(),
		NODE_ENV: z
			.enum(["development", "production", "test"])
			.default("development"),
		// previews the production JSON logs without NODE_ENV=production
		FORCE_JSON_LOGS: z.stringbool().default(false),
	})
	.transform((env) => ({
		port: env.NEST_PORT,
		apiUrl: `http://localhost:${env.NEST_PORT}`,
		webOrigin: env.WEB_ORIGIN,
		nodeEnv: env.NODE_ENV,
		forceJsonLogs: env.FORCE_JSON_LOGS,
	}));
