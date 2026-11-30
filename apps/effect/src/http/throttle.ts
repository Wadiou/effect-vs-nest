import { middlewareGen } from "@orpc/effect";
import { GLOBAL_THROTTLE } from "@repo/shared/auth";

import { TooManyRequests } from "@/http/errors/errors.js";
import { countHit } from "@/platform/rate-limit/rate-limit.js";

import type { ServerContext } from "./orpc.js";

// the address of the client, which a proxy puts first in `x-forwarded-for`
const clientAddress = (headers: Headers) =>
	headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

// counts the request, and refuses it once the client has used up the procedure's limit
export const throttle = middlewareGen<ServerContext>(function* throttle({
	context,
	path,
	next,
}) {
	const retryAfter = yield* countHit({
		// one count per procedure and client address, as NestJS counts per route
		key: `${path.join(".")}:${clientAddress(context.headers)}`,
		limit: GLOBAL_THROTTLE.limit,
		window: GLOBAL_THROTTLE.ttlMs,
	});

	if (retryAfter !== undefined) {
		// tells the client how many seconds to wait
		context.resHeaders?.set("retry-after", String(retryAfter));
		// answered as 429, with the message in the language of the request
		return yield* new TooManyRequests();
	}

	return yield* next();
});
