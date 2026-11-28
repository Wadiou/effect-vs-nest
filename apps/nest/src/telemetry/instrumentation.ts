import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { PgInstrumentation } from "@opentelemetry/instrumentation-pg";
import { PinoInstrumentation } from "@opentelemetry/instrumentation-pino";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { ORPCInstrumentation } from "@orpc/opentelemetry";
import { register } from "import-in-the-middle/register-hooks.mjs";

let sdk: NodeSDK | undefined;

/**
 * Sends traces and logs over OTLP when the standard OTEL_* variables turn it on.
 * Call it before the app is imported, so the libraries can still be patched.
 */
export function startTelemetry() {
	const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT;
	if (endpoint === undefined || endpoint === "") {
		return;
	}
	// patches libraries that are loaded with `import`
	register();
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
