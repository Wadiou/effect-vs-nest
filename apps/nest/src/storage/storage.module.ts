import { Module } from "@nestjs/common";

import { S3StorageProvider } from "./provider/s3-storage.provider.js";
import { StorageUploadRepository } from "./uploads/storage-upload.repository.js";
import { StorageService } from "./uploads/storage.service.js";

@Module({
	providers: [S3StorageProvider, StorageUploadRepository, StorageService],
	exports: [StorageService],
})
export class StorageModule {}
