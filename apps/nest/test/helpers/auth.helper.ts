import type { TestingModule } from "@nestjs/testing";
import { user } from "@repo/db";
import { AuthService, type UserSession } from "@thallesp/nestjs-better-auth";
import { eq } from "drizzle-orm";
import type { FastifyRequest } from "fastify";

import type { Auth } from "@/auth/auth.factory.js";
import { DrizzleService } from "@/drizzle/drizzle.service.js";

// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- no procedure here reads the request
export const mockTestRequest = {} as FastifyRequest;

/** Saves a user and signs them in. */
export async function createTestSession(
	module: TestingModule,
	role: "customer" | "admin" = "customer",
) {
	const auth = module.get<AuthService<Auth>>(AuthService).instance;
	const { test } = await auth.$context;
	if (!("saveUser" in test)) {
		throw new Error("The testUtils plugin is off");
	}
	const saved = await test.saveUser(
		test.createUser({ email: `${crypto.randomUUID()}@test.dev` }),
	);
	await module
		.get(DrizzleService)
		.db.update(user)
		.set({ role })
		.where(eq(user.id, saved.id));
	const { session, user: signedIn } = await test.login({ userId: saved.id });
	const result: UserSession = { session, user: { ...signedIn, role } };
	return result;
}
