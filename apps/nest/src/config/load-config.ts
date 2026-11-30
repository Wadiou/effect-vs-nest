import { z } from "zod";

import { appConfigSchema } from "./env/app.config.js";
import { authConfigSchema } from "./env/auth.config.js";
import { databaseConfigSchema } from "./env/database.config.js";
import { emailConfigSchema } from "./env/email.config.js";
import { redisConfigSchema } from "./env/redis.config.js";
import { storageConfigSchema } from "./env/storage.config.js";

/** Every group reads the same environment and keeps the variables it needs. */
const configSchema = z.object({
	app: appConfigSchema,
	auth: authConfigSchema,
	database: databaseConfigSchema,
	email: emailConfigSchema,
	redis: redisConfigSchema,
	storage: storageConfigSchema,
});

export type AppConfig = z.output<typeof configSchema>;

export function loadAppConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
	const result = configSchema.safeParse(
		Object.fromEntries(
			Object.keys(configSchema.shape).map((group) => [group, env]),
		),
	);
	if (!result.success) {
		// names the variables only, since values can be secrets
		const problems = result.error.issues.map(
			(issue) => `  - ${String(issue.path.at(-1))}: ${issue.message}`,
		);
		throw new Error(`Invalid environment:\n${problems.join("\n")}`);
	}
	return result.data;
}
