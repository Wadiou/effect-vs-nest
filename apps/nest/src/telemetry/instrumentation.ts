import { register } from "node:module";

import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { PgInstrumentation } from "@opentelemetry/instrumentation-pg";
import { PinoInstrumentation } from "@opentelemetry/instrumentation-pino";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { ORPCInstrumentation } from "@orpc/opentelemetry";

let sdk: NodeSDK | undefined;

/**
 * Sends traces and logs over OTLP when the standard OTEL_* variables turn it on.
 * Call it before the app is imported, so the libraries can still be patched.
 */
export function startTelemetry() {
	if (!process.env.OTEL_EXPORTER_OTLP_ENDPOINT) {
		return;
	}
	// patches libraries that are loaded with `import`
	// oxlint-disable-next-line typescript/no-deprecated -- the OpenTelemetry hook is a loader that only `register` takes
	register("@opentelemetry/instrumentation/hook.mjs", import.meta.url);
	sdk = new NodeSDK({
		serviceName: "nest",
		instrumentations: [
			new HttpInstrumentation(),
			new PgInstrumentation(),
			new PinoInstrumentation(),
			new ORPCInstrumentation(),
		],
	});
	sdk.start();
}

/** Sends what is still buffered. */
export async function stopTelemetry() {
	await sdk?.shutdown();
}
