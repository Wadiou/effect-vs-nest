import { Config, Context, Effect, Layer } from "effect";

import { appConfig } from "./env/app.config.js";
import { authConfig } from "./env/auth.config.js";
import { databaseConfig } from "./env/database.config.js";

// every setting of the app. A wrong or missing variable fails the layer, so the app does not boot
export class AppConfig extends Context.Service<AppConfig>()("app/AppConfig", {
	make: Effect.gen(function* make() {
		return {
			app: yield* appConfig,
			auth: yield* authConfig,
			database: yield* Config.all(databaseConfig),
		};
	}),
}) {
	static readonly layer = Layer.effect(AppConfig, AppConfig.make);
}
