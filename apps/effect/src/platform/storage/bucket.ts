import {
	DeleteObjectCommand,
	GetObjectCommand,
	HeadObjectCommand,
	NotFound,
	PutObjectCommand,
	S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { PRESIGN_TTL_SECONDS } from "@repo/shared/storage";
import { Context, Effect, Layer, Redacted } from "effect";

import { AppConfig } from "@/platform/config/app-config.js";

import { StorageError } from "./storage.errors.js";

// runs a call to storage, and turns a rejection into a `StorageError`
const call = <A>(run: () => Promise<A>) =>
	Effect.tryPromise({
		try: run,
		catch: (cause) => new StorageError({ cause }),
	});

// the calls to the bucket. Works with any S3-compatible storage
const operations = (client: S3Client, name: string) => ({
	// a link the browser can upload to, for this exact type and size
	presignPut: (file: {
		readonly objectKey: string;
		readonly contentType: string;
		readonly contentLength: number;
	}) =>
		call(async () =>
			getSignedUrl(
				client,
				new PutObjectCommand({
					Bucket: name,
					Key: file.objectKey,
					ContentType: file.contentType,
					ContentLength: file.contentLength,
				}),
				{
					expiresIn: PRESIGN_TTL_SECONDS,
					// without this only the size is locked
					signableHeaders: new Set(["content-type"]),
				},
			),
		),

	// the size and type of a stored file, null when there is none
	head: (objectKey: string) =>
		call(async () => {
			try {
				const { ContentLength, ContentType } = await client.send(
					new HeadObjectCommand({ Bucket: name, Key: objectKey }),
				);
				return { contentLength: ContentLength, contentType: ContentType };
			} catch (error) {
				if (error instanceof NotFound) {
					return null;
				}
				throw error;
			}
		}),

	// the first bytes of a file, enough to tell what it really is
	readStart: (objectKey: string, length: number) =>
		call(async () => {
			const { Body } = await client.send(
				new GetObjectCommand({
					Bucket: name,
					Key: objectKey,
					Range: `bytes=0-${length - 1}`,
				}),
			);
			return (await Body?.transformToByteArray()) ?? new Uint8Array();
		}),

	// a missing file is not an error
	delete: (objectKey: string) =>
		call(async () => {
			await client.send(
				new DeleteObjectCommand({ Bucket: name, Key: objectKey }),
			);
		}),
});

export class Bucket extends Context.Service<
	Bucket,
	ReturnType<typeof operations>
>()("app/Bucket") {
	static readonly layer = Layer.effect(
		Bucket,
		Effect.gen(function* open() {
			const { storage } = yield* AppConfig;
			const client = yield* Effect.acquireRelease(
				Effect.sync(
					() =>
						new S3Client({
							region: "auto",
							endpoint: storage.endpoint,
							// the bucket goes in the path, as a local address has no subdomains
							forcePathStyle: true,
							// otherwise the upload link carries a checksum of an empty file
							requestChecksumCalculation: "WHEN_REQUIRED",
							credentials: {
								accessKeyId: Redacted.value(storage.accessKeyId),
								secretAccessKey: Redacted.value(storage.secretAccessKey),
							},
						}),
				),
				(opened) =>
					Effect.sync(() => {
						opened.destroy();
					}),
			);
			return Bucket.of(operations(client, storage.bucket));
		}),
	);
}
