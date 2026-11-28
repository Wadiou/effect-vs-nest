import { type Context, Effect } from "effect";

import type { Services } from "@/app/services.js";
import { BetterAuth } from "@/modules/auth/auth.js";
import { authRequestSpan } from "@/modules/auth/request-span.js";

import type { HandleAuth } from "./app.js";
import { traced } from "./request-trace.js";

// Better Auth answers every failure itself, so a rejection is a defect
const handle = (request: Request) =>
	Effect.gen(function* authRoute() {
		const auth = yield* BetterAuth;
		const span = yield* Effect.orDie(Effect.currentSpan);
		return yield* Effect.promise(async () =>
			// whatever Better Auth calls while answering can read this span
			authRequestSpan.run(span, async () => auth.handler(request)),
		);
	});

// hands a request to Better Auth, traced and logged like a procedure
export const createAuthHandler =
	(services: Context.Context<Services>): HandleAuth =>
	async (request) =>
		Effect.runPromiseWith(services)(traced(request, handle(request)));
