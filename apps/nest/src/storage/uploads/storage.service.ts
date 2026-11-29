import { Injectable, Logger } from "@nestjs/common";
import { ORPCError } from "@orpc/server";
import {
	type ImageContentType,
	UPLOAD_SESSION_TTL_SECONDS,
} from "@repo/shared/storage";
import { fileTypeFromBuffer } from "file-type";

import { S3StorageProvider } from "../provider/s3-storage.provider.js";
import { StorageUploadRepository } from "./storage-upload.repository.js";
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

type Upload = NonNullable<
	Awaited<ReturnType<StorageUploadRepository["findById"]>>
>;

@Injectable()
export class StorageService {
	private readonly logger = new Logger(StorageService.name);

	constructor(
		private readonly provider: S3StorageProvider,
		private readonly uploads: StorageUploadRepository,
	) {}

	/** Step 1: records the upload as pending and signs the link to send the file to. */
	async presignUpload(file: {
		userId: string;
		folder: string;
		contentType: ImageContentType;
		contentLength: number;
	}) {
		return this.orFail(new UploadInitiateFailed(), async () => {
			const uploadId = crypto.randomUUID();
			const objectKey = `${file.folder}/${uploadId}.${EXTENSIONS[file.contentType]}`;
			await this.uploads.insert({
				id: uploadId,
				createdBy: file.userId,
				objectKey,
				expectedContentType: file.contentType,
				expectedContentLength: file.contentLength,
				expiresAt: new Date(Date.now() + UPLOAD_SESSION_TTL_SECONDS * 1000),
			});
			const uploadUrl = await this.provider.presignPut({
				objectKey,
				contentType: file.contentType,
				contentLength: file.contentLength,
			});
			return {
				uploadId,
				uploadUrl,
				requiredHeaders: { "Content-Type": file.contentType },
			};
		});
	}

	/**
	 * Step 2: checks that the file which arrived is the announced one, by its size, type and first
	 * bytes, then marks it completed. A late or wrong file is deleted.
	 */
	async verifyUpload(userId: string, uploadId: string) {
		return this.orFail(new UploadCompleteFailed(), async () => {
			const upload = await this.uploads.findById(uploadId);
			if (!upload) {
				throw new UploadNotFound();
			}
			if (upload.createdBy !== userId) {
				throw new UploadForbidden();
			}
			if (upload.status !== "pending") {
				throw new UploadInvalid();
			}
			if (Date.now() > upload.expiresAt.getTime()) {
				await this.reject(upload, "expired");
				throw new UploadExpired();
			}
			if (!(await this.isAnnouncedFile(upload))) {
				await this.reject(upload, "failed");
				throw new UploadInvalid();
			}
			await this.uploads.setStatus(upload.id, "completed", new Date());
			return upload;
		});
	}

	/** Removes a file and the record of its upload. */
	async delete(objectKey: string) {
		await this.orFail(new UploadCompleteFailed(), async () => {
			await this.provider.delete(objectKey);
			await this.uploads.deleteByObjectKey(objectKey);
		});
	}

	private async isAnnouncedFile(upload: Upload) {
		const stored = await this.provider.head(upload.objectKey);
		if (
			stored?.contentLength !== upload.expectedContentLength ||
			stored.contentType !== upload.expectedContentType
		) {
			return false;
		}
		// the type header can lie, so the first bytes are read too
		const bytes = await this.provider.readStart(upload.objectKey, SNIFF_BYTES);
		const found = await fileTypeFromBuffer(bytes);
		return found?.mime === upload.expectedContentType;
	}

	private async reject(upload: Upload, status: "failed" | "expired") {
		try {
			await this.provider.delete(upload.objectKey);
		} catch (error) {
			this.logger.warn(error, "Could not delete a refused upload");
		}
		await this.uploads.setStatus(upload.id, status);
	}

	/** Expected errors pass through. Anything else is logged and answered as `failure`. */
	private async orFail<T>(
		failure: ORPCError<string, unknown>,
		run: () => Promise<T>,
	) {
		try {
			return await run();
		} catch (error) {
			if (error instanceof ORPCError) {
				throw error;
			}
			this.logger.error(error, "Storage failure");
			throw failure;
		}
	}
}
