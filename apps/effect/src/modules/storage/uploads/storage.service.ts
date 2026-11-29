import { randomUUID } from "node:crypto";

import {
	type ImageContentType,
	UPLOAD_SESSION_TTL_SECONDS,
} from "@repo/shared/storage";
import { Clock, Context, Effect, Layer } from "effect";
import { fileTypeFromBuffer } from "file-type";

import { Bucket } from "@/platform/storage/bucket.js";
import type { StorageError } from "@/platform/storage/storage.errors.js";

import {
	type StorageUpload,
	StorageUploadsRepository,
} from "../storage-uploads.repository.js";
import {
	UploadCompleteFailed,
	UploadExpired,
	UploadForbidden,
	UploadInitiateFailed,
	UploadInvalid,
	UploadNotFound,
} from "./storage.errors.js";

// as many bytes as `file-type` looks at
const SNIFF_BYTES = 4100;

const EXTENSIONS: Record<ImageContentType, string> = {
	"image/jpeg": "jpg",
	"image/png": "png",
	"image/webp": "webp",
};

// storage failing is not the user's mistake: logged, and answered as `failure`
const orFail =
	<F>(failure: F) =>
	<A, E, R>(effect: Effect.Effect<A, E | StorageError, R>) =>
		effect.pipe(
			// oxlint-disable-next-line promise/prefer-await-to-callbacks -- an Effect operator, not a Node callback
			Effect.catchTag("StorageError", (error) =>
				Effect.logError("Storage failure", error).pipe(
					Effect.andThen(Effect.fail(failure)),
				),
			),
		);

export class StorageService extends Context.Service<StorageService>()(
	"app/StorageService",
	{
		make: Effect.gen(function* make() {
			const bucket = yield* Bucket;
			const uploads = yield* StorageUploadsRepository;

			// deletes the file of a refused upload and marks its record
			const reject = (upload: StorageUpload, status: "failed" | "expired") =>
				bucket.delete(upload.objectKey).pipe(
					// oxlint-disable-next-line promise/prefer-await-to-callbacks -- an Effect operator, not a Node callback
					Effect.catch((error) =>
						Effect.logWarning("Could not delete a refused upload", error),
					),
					Effect.andThen(uploads.setStatus(upload.id, status)),
				);

			// size, type and first bytes, as the type header can lie
			const isAnnouncedFile = Effect.fn("StorageService.isAnnouncedFile")(
				function* isAnnouncedFile(upload: StorageUpload) {
					const stored = yield* bucket.head(upload.objectKey);
					if (
						stored?.contentLength !== upload.expectedContentLength ||
						stored.contentType !== upload.expectedContentType
					) {
						return false;
					}
					const bytes = yield* bucket.readStart(upload.objectKey, SNIFF_BYTES);
					const found = yield* Effect.promise(async () =>
						fileTypeFromBuffer(bytes),
					);
					return found?.mime === upload.expectedContentType;
				},
			);

			return {
				// step 1: records the upload as pending and signs the link to send the file to
				presignUpload: Effect.fn("StorageService.presignUpload")(
					function* presignUpload(file: {
						readonly userId: string;
						readonly folder: string;
						readonly contentType: ImageContentType;
						readonly contentLength: number;
					}) {
						const uploadId = randomUUID();
						const objectKey = `${file.folder}/${uploadId}.${EXTENSIONS[file.contentType]}`;
						const now = yield* Clock.currentTimeMillis;
						yield* uploads.insert({
							id: uploadId,
							createdBy: file.userId,
							objectKey,
							expectedContentType: file.contentType,
							expectedContentLength: file.contentLength,
							expiresAt: new Date(now + UPLOAD_SESSION_TTL_SECONDS * 1000),
						});
						const uploadUrl = yield* bucket.presignPut({
							objectKey,
							contentType: file.contentType,
							contentLength: file.contentLength,
						});
						return {
							uploadId,
							uploadUrl,
							requiredHeaders: { "Content-Type": file.contentType },
						};
					},
					orFail(new UploadInitiateFailed()),
				),

				// step 2: checks the file that arrived. A late or wrong file is deleted
				verifyUpload: Effect.fn("StorageService.verifyUpload")(
					function* verifyUpload(userId: string, uploadId: string) {
						const upload = yield* uploads.findById(uploadId);
						if (!upload) {
							return yield* new UploadNotFound();
						}
						if (upload.createdBy !== userId) {
							return yield* new UploadForbidden();
						}
						if (upload.status !== "pending") {
							return yield* new UploadInvalid();
						}
						const now = yield* Clock.currentTimeMillis;
						if (now > upload.expiresAt.getTime()) {
							yield* reject(upload, "expired");
							return yield* new UploadExpired();
						}
						if (!(yield* isAnnouncedFile(upload))) {
							yield* reject(upload, "failed");
							return yield* new UploadInvalid();
						}
						yield* uploads.setStatus(upload.id, "completed", new Date(now));
						return upload;
					},
					orFail(new UploadCompleteFailed()),
				),

				// removes a file and the record of its upload
				delete: Effect.fn("StorageService.delete")(function* remove(
					objectKey: string,
				) {
					yield* bucket.delete(objectKey);
					yield* uploads.deleteByObjectKey(objectKey);
				}, orFail(new UploadCompleteFailed())),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(
		StorageService,
		StorageService.make,
	).pipe(Layer.provide([Bucket.layer, StorageUploadsRepository.layer]));
}
