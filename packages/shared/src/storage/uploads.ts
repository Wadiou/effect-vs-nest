export const IMAGE_CONTENT_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp",
] as const;

export type ImageContentType = (typeof IMAGE_CONTENT_TYPES)[number];

export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;

export const UPLOAD_STATUSES = [
	"pending",
	"completed",
	"failed",
	"expired",
] as const;

export type UploadStatus = (typeof UPLOAD_STATUSES)[number];

// how long the upload link works
export const PRESIGN_TTL_SECONDS = 15 * 60;
// how long a started upload may take to be completed
export const UPLOAD_SESSION_TTL_SECONDS = 24 * 60 * 60;
