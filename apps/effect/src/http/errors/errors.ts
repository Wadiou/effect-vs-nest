/* oxlint-disable max-classes-per-file -- the errors any route can answer live together */
import { Data } from "effect";

import type { ClientError } from "./client-error.js";

export class Unauthorized
	extends Data.TaggedError("Unauthorized")
	implements ClientError<"UNAUTHORIZED">
{
	readonly httpCode = "UNAUTHORIZED";
	readonly code = "UNAUTHORIZED";
}

export class Forbidden
	extends Data.TaggedError("Forbidden")
	implements ClientError<"FORBIDDEN">
{
	readonly httpCode = "FORBIDDEN";
	readonly code = "FORBIDDEN";
}
