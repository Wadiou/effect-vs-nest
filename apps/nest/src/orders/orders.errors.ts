/* oxlint-disable max-classes-per-file, unicorn/custom-error-definition -- the errors of a feature live together; oRPC types `name` as "ORPCError" */
import { ClientError } from "@/common/errors/client-error.js";

export class OrderNotFound extends ClientError<"ORDER_NOT_FOUND"> {
	constructor() {
		super("NOT_FOUND", "ORDER_NOT_FOUND", "Order not found");
	}
}

export class OrderNotCancellable extends ClientError<"ORDER_NOT_CANCELLABLE"> {
	constructor() {
		super("CONFLICT", "ORDER_NOT_CANCELLABLE", "This order can't be cancelled");
	}
}
