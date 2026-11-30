import { SmartCoercionHandlerPlugin } from "@orpc/json-schema";
import { OpenAPIHandler } from "@orpc/openapi/fetch";
import {
	COMMON_ERROR_STATUS_MAP,
	ORPCError,
	onError,
	ValidationError,
} from "@orpc/server";
import { ResponseHeadersPlugin } from "@orpc/server/plugins";
import { ZodToJsonSchemaConverter } from "@orpc/zod";
import { Context, Effect, Option, Tracer } from "effect";
import { z } from "zod";

import type { Services } from "@/app/services.js";

import type { HandleRpc } from "./app.js";
import { requestContext, type ServerContext } from "./orpc.js";
import { traced } from "./request-trace.js";

export type RpcRouter = ConstructorParameters<
	typeof OpenAPIHandler<ServerContext>
>[0];

// says on the request span why oRPC refused the request
const noteErrorType = (context: ServerContext, type: string) => {
	// outside Effect, so the span is read from the context by hand
	const span = Context.getOption(context["effect/context"], Tracer.ParentSpan);
	if (Option.isSome(span) && span.value._tag === "Span") {
		span.value.attribute("error.type", type);
	}
};

// oRPC answers a bad input with BAD_REQUEST and a bad output with a plain 500, so both get a code
const validationErrors = onError<
	{ context: ServerContext; next: () => Promise<unknown> },
	[]
>(
	// oxlint-disable-next-line promise/prefer-await-to-callbacks -- oRPC hands the error to this hook
	(error, { context }) => {
		if (
			!(error instanceof ORPCError) ||
			!(error.cause instanceof ValidationError)
		) {
			return;
		}
		if (error.code === "BAD_REQUEST") {
			noteErrorType(context, "INPUT_VALIDATION_FAILED");
			const zodError = new z.ZodError(
				// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the contract's schemas are Zod, so are the issues
				error.cause.issues as z.core.$ZodIssue[],
			);
			throw new ORPCError("INPUT_VALIDATION_FAILED", {
				message: z.prettifyError(zodError),
				data: z.flattenError(zodError),
				cause: error.cause,
			});
		}
		if (error.code === "INTERNAL_SERVER_ERROR") {
			noteErrorType(context, "OUTPUT_VALIDATION_FAILED");
			throw new ORPCError("OUTPUT_VALIDATION_FAILED", { cause: error.cause });
		}
	},
);

/**
 * Answers a request with the procedures of the router, as one trace: handler, service methods
 * (`Effect.fn`) and queries become child spans of the request span.
 * Returns undefined when no procedure matches, so Hono goes on to its next route.
 */
export const createRpcHandler = (
	router: RpcRouter,
	services: Context.Context<Services>,
): HandleRpc => {
	const rpc = new OpenAPIHandler<ServerContext>(router, {
		plugins: [
			// lets a middleware set headers on the response, errors included
			new ResponseHeadersPlugin(),
			// a query string holds only text, so this turns it into the types of the schema
			new SmartCoercionHandlerPlugin({
				converters: [new ZodToJsonSchemaConverter()],
			}),
		],
		// oRPC does not know the status of the two validation codes
		errorStatusMap: {
			...COMMON_ERROR_STATUS_MAP,
			INPUT_VALIDATION_FAILED: 422,
			OUTPUT_VALIDATION_FAILED: 500,
		},
		clientInterceptors: [validationErrors],
	});

	const handle = (request: Request) =>
		Effect.gen(function* procedures() {
			// the services with the request span as parent, so handler spans nest under it
			const context = yield* Effect.context<Services>();
			const { response } = yield* Effect.promise(async () =>
				rpc.handle(request, {
					context: requestContext(context, request.headers),
				}),
			);
			return response;
		});

	// `runPromiseWith`: runs an effect with these services, and gives a Promise
	return async (request) =>
		Effect.runPromiseWith(services)(traced(request, handle(request)));
};
