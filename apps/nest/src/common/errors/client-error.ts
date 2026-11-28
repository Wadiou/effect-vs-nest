/* oxlint-disable max-classes-per-file, unicorn/custom-error-definition -- a subclass cannot rename it; oRPC types `name` as "ORPCError" */
import { ORPCError } from "@orpc/server";

type ORPCErrorCode = ConstructorParameters<typeof ORPCError>[0];

/** An expected failure: its status, and its own code in `data`. */
export class ClientError<Code extends string = string> extends ORPCError<
	ORPCErrorCode,
	{ code: Code }
> {
	constructor(httpCode: ORPCErrorCode, code: Code, message: string) {
		super(httpCode, { message, data: { code } });
	}
}
