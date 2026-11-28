import { Effect } from "effect";

// info below 400, warn for a client error, error for a server error
const levelOf = (status: number) => {
	if (status >= 500) {
		return Effect.logError;
	}
	if (status >= 400) {
		return Effect.logWarning;
	}
	return Effect.logInfo;
};

/**
 * Makes one request one trace: a server span as its root, one log line at a level that fits the
 * status, and an `x-trace-id` header, so a bug report can quote the trace.
 * An `undefined` answer means the request was not for this handler, and nothing is logged.
 */
export const traced = <A extends Response | undefined, R>(
	request: Request,
	handle: Effect.Effect<A, never, R>,
) => {
	// without the query, which can hold a token
	const path = new URL(request.url).pathname;

	return Effect.gen(function* trace() {
		// `currentSpan`: the open span. `orDie`: `withSpan` below always opens one
		const span = yield* Effect.orDie(Effect.currentSpan);
		const response = yield* handle;
		if (!response) {
			return response;
		}
		const { status } = response;
		yield* Effect.annotateCurrentSpan("http.response.status_code", status);
		yield* levelOf(status)("request").pipe(
			Effect.annotateLogs({
				method: request.method,
				path,
				status,
				traceId: span.traceId,
			}),
		);
		response.headers.set("x-trace-id", span.traceId);
		// a span is an error only when its effect fails, so a 5xx fails until it left the span
		if (status >= 500) {
			return yield* Effect.fail(
				Object.assign(new Error(`HTTP ${status}`), { response }),
			);
		}
		return response;
	}).pipe(
		// times the request for the log line
		Effect.withLogSpan("request"),
		// starts the request span
		Effect.withSpan(`${request.method} ${path}`, {
			kind: "server",
			attributes: { "http.request.method": request.method, "url.path": path },
		}),
		// takes the 5xx failure back after the span ended, and answers with its response
		Effect.catch(({ response }) => Effect.succeed(response)),
	);
};
