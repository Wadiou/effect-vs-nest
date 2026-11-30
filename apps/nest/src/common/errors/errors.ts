/* oxlint-disable max-classes-per-file, unicorn/custom-error-definition -- the errors any route can answer live together; oRPC types `name` as "ORPCError" */
import { ClientError } from "./client-error.js";

// the errors any route can answer
export class Unauthorized extends ClientError<"UNAUTHORIZED"> {
	constructor() {
		super("UNAUTHORIZED", "UNAUTHORIZED");
	}
}

export class Forbidden extends ClientError<"FORBIDDEN"> {
	constructor() {
		super("FORBIDDEN", "FORBIDDEN");
	}
}

export class TooManyRequests extends ClientError<"TOO_MANY_REQUESTS"> {
	constructor() {
		super("TOO_MANY_REQUESTS", "TOO_MANY_REQUESTS");
	}
}
