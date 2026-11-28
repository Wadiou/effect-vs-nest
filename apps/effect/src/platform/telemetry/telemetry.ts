import { Effect, Layer, Logger } from "effect";
import { FetchHttpClient } from "effect/http";
import { Otlp, OtlpSerialization } from "effect/observability";

import { AppConfig } from "@/platform/config/app-config.js";

// sends spans, logs and metrics over OTLP when the standard OTEL_* variables turn it on
const Exporter = Otlp.layerFromConfig({
	resource: { serviceName: "effect" },
}).pipe(
	// the HTTP client that sends the batches, and the JSON body format of OTLP
	Layer.provide(
		Layer.mergeAll(FetchHttpClient.layer, OtlpSerialization.layerJson),
	),
);

// production prints one JSON object per line, and development keeps the readable default
const StdoutJson = Layer.unwrap(
	Effect.gen(function* layer() {
		const { app } = yield* AppConfig;
		return app.nodeEnv === "production" || app.forceJsonLogs
			? Logger.layer([Logger.consoleJson])
			: Layer.empty;
	}),
).pipe(Layer.provide(AppConfig.layer));

// the exporter sits on top of the stdout logger, so it adds its logger instead of being replaced
export const Telemetry = Exporter.pipe(Layer.provideMerge(StdoutJson));
