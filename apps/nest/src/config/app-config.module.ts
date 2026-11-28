import { Global, Module } from "@nestjs/common";

import { APP_CONFIG } from "@/di/injection-tokens.js";

import { loadAppConfig } from "./load-config.js";

@Global()
@Module({
	providers: [{ provide: APP_CONFIG, useFactory: () => loadAppConfig() }],
	exports: [APP_CONFIG],
})
export class AppConfigModule {}
