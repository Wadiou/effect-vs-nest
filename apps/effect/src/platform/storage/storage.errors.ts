import { Data } from "effect";

// storage could not be reached, or refused the request
export class StorageError extends Data.TaggedError("StorageError")<{
	readonly cause: unknown;
}> {}
