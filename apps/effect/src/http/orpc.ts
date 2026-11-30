import { middlewareGen, type WithEffectContext } from "@orpc/effect";
import { implement } from "@orpc/server";
import type { ResponseHeadersPluginContext } from "@orpc/server/plugins";
import { contract } from "@repo/contract";
import { Context, Effect } from "effect";

import type { Services } from "@/app/services.js";
import { Forbidden, Unauthorized } from "@/http/errors/errors.js";
import { makeWrapErrors } from "@/http/errors/wrap.js";
import { Translator } from "@/http/i18n/translator.js";
import { BetterAuth } from "@/modules/auth/auth.js";

import { throttle } from "./throttle.js";

export type Role = "customer" | "admin";

export interface ServerContext
	extends WithEffectContext<Services>, ResponseHeadersPluginContext {
	headers: Headers;
}

/** The oRPC context of one request: its headers, the services, and the error mapping. */
export const requestContext = (
	services: Context.Context<Services>,
	headers: Headers,
): ServerContext => ({
	headers,
	"effect/context": services,
	"effect/wrap": makeWrapErrors(Context.get(services, Translator)),
});

// every procedure counts its request first, so the limit also protects the login check
const base = implement(contract).$context<ServerContext>().use(throttle);

export const anonymous = base;

/**
 * Reads the Better Auth session and gives the handler the user and the session. With roles, the user
 * must have one of them. It runs before the input is validated.
 */
export const authed = (roles?: readonly Role[]) =>
	base.use(
		middlewareGen(function* readSession({ context, next }) {
			const auth = yield* BetterAuth;
			// `promise`: runs an async function. A rejection means Better Auth failed, so it is a 500
			const session = yield* Effect.promise(async () =>
				auth.api.getSession({ headers: context.headers }),
			).pipe(Effect.withSpan("BetterAuth.getSession"));
			if (!session) {
				return yield* new Unauthorized();
			}
			// labels the request span with whose request this is
			yield* Effect.annotateCurrentSpan("user.id", session.user.id);
			if (roles && !roles.some((role) => role === session.user.role)) {
				return yield* new Forbidden();
			}
			return yield* next({
				context: { user: session.user, session: session.session },
			});
		}),
	);
