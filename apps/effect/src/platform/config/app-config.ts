import { Config, Context, Effect, Layer } from "effect";

import { appConfig } from "./env/app.config.js";
import { authConfig } from "./env/auth.config.js";
import { databaseConfig } from "./env/database.config.js";
import { emailConfig } from "./env/email.config.js";
import { redisConfig } from "./env/redis.config.js";
import { storageConfig } from "./env/storage.config.js";

// every setting of the app. A wrong or missing variable fails the layer, so the app does not boot
export class AppConfig extends Context.Service<AppConfig>()("app/AppConfig", {
	make: Effect.gen(function* make() {
		return {
			app: yield* appConfig,
			auth: yield* authConfig,
			database: yield* Config.all(databaseConfig),
			email: yield* emailConfig,
			redis: yield* Config.all(redisConfig),
			storage: yield* storageConfig,
		};
	}),
}) {
	static readonly layer = Layer.effect(AppConfig, AppConfig.make);
}
