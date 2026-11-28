import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { Test } from "@nestjs/testing";

import { AppModule } from "@/app.module.js";
import { loadAppConfig } from "@/config/load-config.js";
import { createHttpAdapter } from "@/http-adapter.js";

/** Boots the app over HTTP as the server does. */
export async function createTestApp() {
	const module = await Test.createTestingModule({
		imports: [AppModule],
	}).compile();

	const app = module.createNestApplication<NestFastifyApplication>(
		createHttpAdapter(loadAppConfig()),
		{ bodyParser: false, logger: false },
	);
	await app.init();
	await app.getHttpAdapter().getInstance().ready();
	return app;
}
