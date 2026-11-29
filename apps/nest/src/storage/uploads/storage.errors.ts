/* oxlint-disable max-classes-per-file, unicorn/custom-error-definition -- the errors of a feature live together; oRPC types `name` as "ORPCError" */
import { ClientError } from "@/common/errors/client-error.js";

export class UploadNotFound extends ClientError<"UPLOAD_NOT_FOUND"> {
	constructor() {
		super("NOT_FOUND", "UPLOAD_NOT_FOUND");
	}
}

// someone else started this upload
export class UploadForbidden extends ClientError<"UPLOAD_FORBIDDEN"> {
	constructor() {
		super("FORBIDDEN", "UPLOAD_FORBIDDEN");
	}
}

export class UploadExpired extends ClientError<"UPLOAD_EXPIRED"> {
	constructor() {
		super("BAD_REQUEST", "UPLOAD_EXPIRED");
	}
}

// the file that arrived is not the one announced
export class UploadInvalid extends ClientError<"UPLOAD_VALIDATION_FAILED"> {
	constructor() {
		super("BAD_REQUEST", "UPLOAD_VALIDATION_FAILED");
	}
}

export class UploadInitiateFailed extends ClientError<"UPLOAD_INITIATE_FAILED"> {
	constructor() {
		super("INTERNAL_SERVER_ERROR", "UPLOAD_INITIATE_FAILED");
	}
}

export class UploadCompleteFailed extends ClientError<"UPLOAD_COMPLETE_FAILED"> {
	constructor() {
		super("INTERNAL_SERVER_ERROR", "UPLOAD_COMPLETE_FAILED");
	}
}
