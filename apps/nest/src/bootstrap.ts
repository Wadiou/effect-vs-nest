import fastifyHelmet from "@fastify/helmet";
import { NestFactory } from "@nestjs/core";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { Logger } from "nestjs-pino";

import { loadAppConfig } from "@/config/load-config.js";

import { AppModule } from "./app.module.js";
import { createHttpAdapter } from "./http-adapter.js";

const config = loadAppConfig();
const app = await NestFactory.create<NestFastifyApplication>(
	AppModule,
	createHttpAdapter(config),
	{ bodyParser: false, bufferLogs: true },
);
app.useLogger(app.get(Logger));
app.enableShutdownHooks();
await app.register(fastifyHelmet);
await app.listen(config.app.port, "0.0.0.0");
app.get(Logger).log(`Listening on ${config.app.apiUrl}`, "Bootstrap");
