/* oxlint-disable max-classes-per-file -- the errors of a feature live together */
import { Data } from "effect";

import type { ClientError } from "@/http/errors/client-error.js";

export class UploadNotFound
	extends Data.TaggedError("UploadNotFound")
	implements ClientError<"UPLOAD_NOT_FOUND">
{
	readonly httpCode = "NOT_FOUND";
	readonly code = "UPLOAD_NOT_FOUND";
}

// someone else started this upload
export class UploadForbidden
	extends Data.TaggedError("UploadForbidden")
	implements ClientError<"UPLOAD_FORBIDDEN">
{
	readonly httpCode = "FORBIDDEN";
	readonly code = "UPLOAD_FORBIDDEN";
}

export class UploadExpired
	extends Data.TaggedError("UploadExpired")
	implements ClientError<"UPLOAD_EXPIRED">
{
	readonly httpCode = "BAD_REQUEST";
	readonly code = "UPLOAD_EXPIRED";
}

// the file that arrived is not the one announced
export class UploadInvalid
	extends Data.TaggedError("UploadInvalid")
	implements ClientError<"UPLOAD_VALIDATION_FAILED">
{
	readonly httpCode = "BAD_REQUEST";
	readonly code = "UPLOAD_VALIDATION_FAILED";
}

export class UploadInitiateFailed
	extends Data.TaggedError("UploadInitiateFailed")
	implements ClientError<"UPLOAD_INITIATE_FAILED">
{
	readonly httpCode = "INTERNAL_SERVER_ERROR";
	readonly code = "UPLOAD_INITIATE_FAILED";
}

export class UploadCompleteFailed
	extends Data.TaggedError("UploadCompleteFailed")
	implements ClientError<"UPLOAD_COMPLETE_FAILED">
{
	readonly httpCode = "INTERNAL_SERVER_ERROR";
	readonly code = "UPLOAD_COMPLETE_FAILED";
}
