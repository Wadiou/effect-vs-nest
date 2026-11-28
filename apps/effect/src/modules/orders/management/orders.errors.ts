/* oxlint-disable max-classes-per-file -- the errors of a feature live together */
import { Data } from "effect";

import type { ClientError } from "@/http/errors/client-error.js";

export class OrderNotFound
	extends Data.TaggedError("OrderNotFound")
	implements ClientError<"ORDER_NOT_FOUND">
{
	readonly httpCode = "NOT_FOUND";
	readonly code = "ORDER_NOT_FOUND";
}

export class OrderNotCancellable
	extends Data.TaggedError("OrderNotCancellable")
	implements ClientError<"ORDER_NOT_CANCELLABLE">
{
	readonly httpCode = "CONFLICT";
	readonly code = "ORDER_NOT_CANCELLABLE";
}
