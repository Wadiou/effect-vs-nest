import { ORPCError } from "@orpc/server";
import { Effect } from "effect";

import { localeRequest } from "@/http/i18n/request.js";
import type { Translator } from "@/http/i18n/translator.js";
import type { ServerContext } from "@/http/orpc.js";

import { isClientError } from "./client-error.js";

// one mapping for every error: each carries its own status and translation key
export const makeWrapErrors =
	(
		translator: Translator["Service"],
	): NonNullable<ServerContext["effect/wrap"]> =>
	(effect, options) =>
		effect.pipe(
			// `tapDefect`: logs a bug, which still goes up to oRPC and becomes a plain 500
			Effect.tapDefect((cause) => Effect.logError("Unexpected failure", cause)),
			// `catchIf`: takes only the expected failures
			// oxlint-disable-next-line promise/prefer-await-to-callbacks -- an Effect operator, not a Node callback
			Effect.catchIf(isClientError, (error) => {
				const t = translator.forRequest(localeRequest(options.context));
				// labels the request span with why it was refused
				return Effect.annotateCurrentSpan("error.type", error.code).pipe(
					Effect.andThen(
						Effect.fail(
							new ORPCError(error.httpCode, {
								message: t(`errors.${error.code}`),
								data: { code: error.code },
							}),
						),
					),
				);
			}),
		);
