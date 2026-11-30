import { Data } from "effect";

// the mail server did not take the email
export class MailError extends Data.TaggedError("MailError")<{
	readonly cause: unknown;
}> {}
