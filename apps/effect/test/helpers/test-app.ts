import { createORPCClient } from "@orpc/client";
import type { RouterContractClient } from "@orpc/contract";
import { OpenAPILink } from "@orpc/openapi/fetch";
import { contract } from "@repo/contract";
import { order, product, user } from "@repo/db";
import { eq } from "drizzle-orm";
import { Context, Effect, Exit, Layer, Scope } from "effect";

import { router } from "@/app/router.js";
import { ServicesLayer } from "@/app/services.js";
import { createApp } from "@/http/app.js";
import { createAuthHandler } from "@/http/auth-handler.js";
import type { Role } from "@/http/orpc.js";
import { createRpcHandler } from "@/http/rpc.js";
import { BetterAuth } from "@/modules/auth/auth.js";
import { EmailWorker } from "@/modules/email/email.worker.js";
import { Db } from "@/platform/db/db.js";

/** The real services on the test database, the real router in the Hono app, and helpers to sign in. */
export async function createTestApp() {
	const scope = await Effect.runPromise(Scope.make());
	const services = await Effect.runPromise(
		Layer.buildWithScope(
			EmailWorker.pipe(Layer.provideMerge(ServicesLayer)),
			scope,
		),
	);
	const app = createApp(
		{ webOrigin: "http://localhost:4000" },
		createRpcHandler(router, services),
		createAuthHandler(services),
	);
	const db = Context.get(services, Db);

	// every spec file starts with no orders, products or users
	if (process.env.NODE_ENV !== "test") {
		throw new Error("The specs empty the database, so they need NODE_ENV=test");
	}
	// orders first: their items point at the products
	await Effect.runPromise(
		Effect.all([db.delete(order), db.delete(product), db.delete(user)]),
	);

	/** Creates a user and returns the headers of a session of that user. */
	const login = async (role: Role = "customer") => {
		const { test } = await Context.get(services, BetterAuth).$context;
		if (!("saveUser" in test)) {
			throw new Error("The testUtils plugin is off");
		}
		const saved = await test.saveUser(
			test.createUser({ email: `${crypto.randomUUID()}@test.dev` }),
		);
		await Effect.runPromise(
			db.update(user).set({ role }).where(eq(user.id, saved.id)),
		);
		const { headers } = await test.login({ userId: saved.id });
		return headers;
	};

	// the same client the web uses, signed in when given a session
	const client = (session = new Headers()) =>
		createORPCClient<RouterContractClient<typeof contract>>(
			new OpenAPILink(contract, {
				origin: "http://localhost",
				url: "/",
				fetch: async (url, init) => {
					const headers = new Headers(init?.headers);
					for (const [name, value] of session) {
						headers.set(name, value);
					}
					return app.request(url, { ...init, headers });
				},
			}),
		);

	return {
		app,
		login,
		client,
		close: async () => Effect.runPromise(Scope.close(scope, Exit.void)),
	};
}

export type TestApp = Awaited<ReturnType<typeof createTestApp>>;
