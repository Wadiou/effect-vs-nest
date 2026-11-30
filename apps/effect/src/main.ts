import { Effect, Layer } from "effect";

import { router } from "@/app/router.js";
import { run } from "@/app/run.js";
import { type Services, ServicesLayer } from "@/app/services.js";
import { createApp } from "@/http/app.js";
import { createAuthHandler } from "@/http/auth-handler.js";
import { createRpcHandler } from "@/http/rpc.js";
import { EmailWorker } from "@/modules/email/email.worker.js";
import { AppConfig } from "@/platform/config/app-config.js";

// building this layer starts the HTTP server, and closing it stops the server
const Server = Layer.effectDiscard(
	Effect.gen(function* start() {
		// every service, built once at startup and passed to every request
		const services = yield* Effect.context<Services>();
		const { app: config } = yield* AppConfig;
		const app = createApp(
			config,
			createRpcHandler(router, services),
			createAuthHandler(services),
		);

		const server = yield* Effect.acquireRelease(
			Effect.sync(() => Bun.serve({ port: config.port, fetch: app.fetch })),
			// runs on shutdown, before the services close: waits for requests in progress
			(running) => Effect.promise(async () => running.stop()),
		);

		yield* Effect.logInfo("Server started").pipe(
			Effect.annotateLogs({ url: server.url.href }),
		);
	}),
);

// the email worker runs in the same process as the server
run(Layer.mergeAll(Server, EmailWorker).pipe(Layer.provide(ServicesLayer)));
