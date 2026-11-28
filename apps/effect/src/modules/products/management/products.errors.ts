import { Data } from "effect";

import type { ClientError } from "@/http/errors/client-error.js";

export class ProductNotFound
	extends Data.TaggedError("ProductNotFound")
	implements ClientError<"PRODUCT_NOT_FOUND">
{
	readonly httpCode = "NOT_FOUND";
	readonly code = "PRODUCT_NOT_FOUND";
}
