import { Injectable } from "@nestjs/common";
import { storageUpload } from "@repo/db";
import type { UploadStatus } from "@repo/shared/storage";
import { eq } from "drizzle-orm";

import { DrizzleService } from "@/drizzle/drizzle.service.js";

@Injectable()
export class StorageUploadRepository {
	constructor(private readonly drizzle: DrizzleService) {}

	/** Records an upload before its file is sent. It starts as pending. */
	async insert(upload: typeof storageUpload.$inferInsert) {
		await this.drizzle.db.insert(storageUpload).values(upload);
	}

	async findById(id: string) {
		const [row] = await this.drizzle.db
			.select()
			.from(storageUpload)
			.where(eq(storageUpload.id, id))
			.limit(1);
		return row;
	}

	async setStatus(id: string, status: UploadStatus, completedAt?: Date) {
		await this.drizzle.db
			.update(storageUpload)
			.set({ status, completedAt: completedAt ?? null })
			.where(eq(storageUpload.id, id));
	}

	async deleteByObjectKey(objectKey: string) {
		await this.drizzle.db
			.delete(storageUpload)
			.where(eq(storageUpload.objectKey, objectKey));
	}
}
