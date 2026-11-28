import { Module, type OnApplicationShutdown } from "@nestjs/common";

import { stopTelemetry } from "./instrumentation.js";

@Module({})
export class TelemetryModule implements OnApplicationShutdown {
	async onApplicationShutdown() {
		await stopTelemetry();
	}
}
