import { Logger } from "@nestjs/common";
import { ORPCError, ValidationError } from "@orpc/server";
import { z } from "zod";

const logger = new Logger("oRPC");

/**
 * Names validation errors. An unexpected failure is logged here with its cause,
 * and oRPC then answers it as a plain 500.
 */
export function handleORPCError(error: unknown): never {
	if (!(error instanceof ORPCError)) {
		logger.error(error, "Unexpected failure");
		throw error;
	}
	if (error.cause instanceof ValidationError) {
		if (error.code === "BAD_REQUEST") {
			const zodError = new z.ZodError(
				// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the contract's schemas are Zod, so are the issues
				error.cause.issues as z.core.$ZodIssue[],
			);
			throw new ORPCError("INPUT_VALIDATION_FAILED", {
				message: z.prettifyError(zodError),
				data: z.flattenError(zodError),
				cause: error.cause,
			});
		}
		logger.error(error.cause, "Output validation failed");
		throw new ORPCError("OUTPUT_VALIDATION_FAILED", { cause: error.cause });
	}
	throw error;
}
