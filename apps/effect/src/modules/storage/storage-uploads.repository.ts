import { storageUpload } from "@repo/db";
import type { UploadStatus } from "@repo/shared/storage";
import { eq } from "drizzle-orm";
import { Context, Effect, Layer } from "effect";

import { Db } from "@/platform/db/db.js";

export type StorageUpload = typeof storageUpload.$inferSelect;

// the record of every upload
export class StorageUploadsRepository extends Context.Service<StorageUploadsRepository>()(
	"app/StorageUploadsRepository",
	{
		make: Effect.gen(function* make() {
			const db = yield* Db;

			return {
				// records an upload before its file is sent. It starts as pending
				insert: Effect.fn("StorageUploadsRepository.insert")(function* insert(
					upload: typeof storageUpload.$inferInsert,
				) {
					yield* db.insert(storageUpload).values(upload).pipe(Effect.orDie);
				}),

				findById: Effect.fn("StorageUploadsRepository.findById")(
					function* findById(id: string) {
						const [row] = yield* db
							.select()
							.from(storageUpload)
							.where(eq(storageUpload.id, id))
							.limit(1)
							.pipe(Effect.orDie);
						return row;
					},
				),

				setStatus: Effect.fn("StorageUploadsRepository.setStatus")(
					function* setStatus(
						id: string,
						status: UploadStatus,
						completedAt: Date | null = null,
					) {
						yield* db
							.update(storageUpload)
							.set({ status, completedAt })
							.where(eq(storageUpload.id, id))
							.pipe(Effect.orDie);
					},
				),

				deleteByObjectKey: Effect.fn(
					"StorageUploadsRepository.deleteByObjectKey",
				)(function* deleteByObjectKey(objectKey: string) {
					yield* db
						.delete(storageUpload)
						.where(eq(storageUpload.objectKey, objectKey))
						.pipe(Effect.orDie);
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(
		StorageUploadsRepository,
		StorageUploadsRepository.make,
	);
}
