import { Injectable } from "@nestjs/common";
import type { InitiateProductImageInput } from "@repo/contract";

import { StorageService } from "@/storage/uploads/storage.service.js";

import { ProductsService } from "../products.service.js";

@Injectable()
export class ProductImageService {
	constructor(
		private readonly productsService: ProductsService,
		private readonly storage: StorageService,
	) {}

	/** Step 1 of a new picture: gives the link to send it to. */
	async initiate(
		userId: string,
		{ id, contentType, contentLength }: InitiateProductImageInput,
	) {
		await this.productsService.get(id);
		return this.storage.presignUpload({
			userId,
			folder: "products",
			contentType,
			contentLength,
		});
	}

	/** Step 2: checks the file that arrived, makes it the picture and removes the old one. */
	async complete(userId: string, id: string, uploadId: string) {
		// first, so a missing product does not use up the upload
		const { imageKey: previous } = await this.productsService.get(id);
		const upload = await this.storage.verifyUpload(userId, uploadId);
		const updated = await this.productsService.setImageKey(
			id,
			upload.objectKey,
		);
		if (previous !== null) {
			await this.storage.delete(previous);
		}
		return updated;
	}
}
