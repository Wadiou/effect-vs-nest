/* oxlint-disable max-classes-per-file, unicorn/custom-error-definition -- the errors any route can answer live together; oRPC types `name` as "ORPCError" */
import { ClientError } from "./client-error.js";

// the errors any route can answer
export class Unauthorized extends ClientError<"UNAUTHORIZED"> {
	constructor() {
		super("UNAUTHORIZED", "UNAUTHORIZED", "Must be logged in");
	}
}

export class Forbidden extends ClientError<"FORBIDDEN"> {
	constructor() {
		super("FORBIDDEN", "FORBIDDEN", "Admins only");
	}
}
