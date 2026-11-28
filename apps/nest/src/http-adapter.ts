import { FastifyAdapter } from "@nestjs/platform-fastify";
import { trace } from "@opentelemetry/api";

import type { AppConfig } from "@/config/load-config.js";

const BODY_LIMIT_BYTES = 100 * 1024;

/** The Fastify setup shared by the server and the e2e tests. */
export function createHttpAdapter(config: AppConfig) {
	const adapter = new FastifyAdapter({
		trustProxy: true,
		bodyLimit: BODY_LIMIT_BYTES,
		routerOptions: { ignoreTrailingSlash: true },
	});
	// must run before the app is created, so the auth module sees CORS
	adapter.enableCors({
		origin: [config.app.webOrigin],
		credentials: true,
		methods: ["GET", "POST", "PATCH", "OPTIONS"],
		exposedHeaders: ["x-trace-id"],
	});
	// so a bug report can quote the trace
	adapter.getInstance().addHook("onRequest", (_request, reply, done) => {
		const traceId = trace.getActiveSpan()?.spanContext().traceId;
		if (traceId !== undefined) {
			// set on the raw response, which the auth routes write to directly
			reply.raw.setHeader("x-trace-id", traceId);
		}
		done();
	});
	return adapter;
}
