import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { GLOBAL_THROTTLE } from "@repo/shared/auth";
import type { Redis } from "ioredis";
import request from "supertest";

import { REDIS_CLIENT } from "@/di/injection-tokens.js";
import { RateLimitService } from "@/rate-limit/rate-limit.service.js";

import { createTestApp } from "../helpers/create-test-app.js";

describe("Rate limits", () => {
	let app: NestFastifyApplication;

	beforeAll(async () => {
		app = await createTestApp();
		// counts of an earlier run
		await app.get<Redis>(REDIS_CLIENT).flushdb();
	});

	afterAll(async () => {
		await app.get<Redis>(REDIS_CLIENT).flushdb();
		await app.close();
	});

	it("refuses a route past its limit, before asking for a session", async () => {
		const server = request(app.getHttpServer());
		for (let hit = 0; hit < GLOBAL_THROTTLE.limit; hit += 1) {
			// oxlint-disable-next-line no-await-in-loop -- counted one at a time
			await server.get("/orders").expect(401);
		}

		const refused = await server
			.get("/orders")
			.set("accept-language", "fr")
			.expect(429);

		expect(refused.headers["retry-after"]).toMatch(/^\d+$/u);
		expect(refused.body).toMatchObject({
			code: "TOO_MANY_REQUESTS",
			message: "Trop de requêtes. Réessayez dans un instant.",
			data: { code: "TOO_MANY_REQUESTS" },
		});
	});

	it("counts Better Auth's requests in Redis", async () => {
		const limits = app.get(RateLimitService);
		const rule = { window: 60, max: 1 };

		await expect(limits.consume("visitor", rule)).resolves.toStrictEqual({
			allowed: true,
			retryAfter: null,
		});
		await expect(limits.consume("visitor", rule)).resolves.toMatchObject({
			allowed: false,
		});
	});
});
