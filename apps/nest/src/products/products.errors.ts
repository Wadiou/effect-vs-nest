/* oxlint-disable max-classes-per-file, unicorn/custom-error-definition -- the errors of a feature live together; oRPC types `name` as "ORPCError" */
import { ClientError } from "@/common/errors/client-error.js";

export class ProductNotFound extends ClientError<"PRODUCT_NOT_FOUND"> {
	constructor() {
		super("NOT_FOUND", "PRODUCT_NOT_FOUND", "Product not found");
	}
}

export class OutOfStock extends ClientError<"OUT_OF_STOCK"> {
	constructor() {
		super("CONFLICT", "OUT_OF_STOCK", "Not enough stock");
	}
}
