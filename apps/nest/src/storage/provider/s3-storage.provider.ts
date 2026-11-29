import {
	DeleteObjectCommand,
	GetObjectCommand,
	HeadObjectCommand,
	NotFound,
	PutObjectCommand,
	S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Inject, Injectable } from "@nestjs/common";
import type { OnApplicationShutdown } from "@nestjs/common";
import { PRESIGN_TTL_SECONDS } from "@repo/shared/storage";

import type { AppConfig } from "@/config/load-config.js";
import { APP_CONFIG } from "@/di/injection-tokens.js";

/** The calls to the bucket. Works with any S3-compatible storage. */
@Injectable()
export class S3StorageProvider implements OnApplicationShutdown {
	private readonly client: S3Client;
	private readonly bucket: string;

	constructor(@Inject(APP_CONFIG) { storage }: AppConfig) {
		this.bucket = storage.bucket;
		this.client = new S3Client({
			region: "auto",
			endpoint: storage.endpoint,
			// the bucket goes in the path, as a local address has no subdomains
			forcePathStyle: true,
			// otherwise the upload link carries a checksum of an empty file
			requestChecksumCalculation: "WHEN_REQUIRED",
			credentials: {
				accessKeyId: storage.accessKeyId,
				secretAccessKey: storage.secretAccessKey,
			},
		});
	}

	onApplicationShutdown() {
		this.client.destroy();
	}

	/** A link the browser can upload to, for this exact type and size. */
	async presignPut(file: {
		objectKey: string;
		contentType: string;
		contentLength: number;
	}) {
		return getSignedUrl(
			this.client,
			new PutObjectCommand({
				Bucket: this.bucket,
				Key: file.objectKey,
				ContentType: file.contentType,
				ContentLength: file.contentLength,
			}),
			{
				expiresIn: PRESIGN_TTL_SECONDS,
				// without this only the size is locked
				signableHeaders: new Set(["content-type"]),
			},
		);
	}

	/** The size and type of a stored file, `null` when there is none. */
	async head(objectKey: string) {
		try {
			const { ContentLength, ContentType } = await this.client.send(
				new HeadObjectCommand({ Bucket: this.bucket, Key: objectKey }),
			);
			return { contentLength: ContentLength, contentType: ContentType };
		} catch (error) {
			if (error instanceof NotFound) {
				return null;
			}
			throw error;
		}
	}

	/** The first bytes of a file, enough to tell what it really is. */
	async readStart(objectKey: string, length: number) {
		const { Body } = await this.client.send(
			new GetObjectCommand({
				Bucket: this.bucket,
				Key: objectKey,
				Range: `bytes=0-${length - 1}`,
			}),
		);
		return (await Body?.transformToByteArray()) ?? new Uint8Array();
	}

	/** A missing file is not an error. */
	async delete(objectKey: string) {
		await this.client.send(
			new DeleteObjectCommand({ Bucket: this.bucket, Key: objectKey }),
		);
	}
}
