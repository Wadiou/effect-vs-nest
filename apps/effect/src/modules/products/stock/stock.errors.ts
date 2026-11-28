import { Data } from "effect";

import type { ClientError } from "@/http/errors/client-error.js";

export class OutOfStock
	extends Data.TaggedError("OutOfStock")
	implements ClientError<"OUT_OF_STOCK">
{
	readonly httpCode = "CONFLICT";
	readonly code = "OUT_OF_STOCK";
}
