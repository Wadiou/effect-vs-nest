import { Test } from "@nestjs/testing";

import { AppModule } from "@/app.module.js";

/** Boots the app without HTTP, to call controllers directly. */
export async function createIntegrationTestModule() {
	const module = await Test.createTestingModule({
		imports: [AppModule],
	}).compile();
	await module.init();
	return module;
}
