import type { InitiateProductImageInput } from "@repo/contract";
import { Context, Effect, Layer } from "effect";

import { StorageService } from "@/modules/storage/uploads/storage.service.js";

import { ProductsService } from "../management/products.service.js";

export class ProductImageService extends Context.Service<ProductImageService>()(
	"app/ProductImageService",
	{
		make: Effect.gen(function* make() {
			const products = yield* ProductsService;
			const storage = yield* StorageService;

			return {
				// step 1 of a new picture: gives the link to send it to
				initiate: Effect.fn("ProductImageService.initiate")(function* initiate(
					userId: string,
					{ id, contentType, contentLength }: InitiateProductImageInput,
				) {
					yield* products.get(id);
					return yield* storage.presignUpload({
						userId,
						folder: "products",
						contentType,
						contentLength,
					});
				}),

				// step 2: checks the file, makes it the picture and removes the old one
				complete: Effect.fn("ProductImageService.complete")(function* complete(
					userId: string,
					id: string,
					uploadId: string,
				) {
					// first, so a missing product does not use up the upload
					const { imageKey: previous } = yield* products.get(id);
					const upload = yield* storage.verifyUpload(userId, uploadId);
					const updated = yield* products.setImageKey(id, upload.objectKey);
					if (previous !== null) {
						yield* storage.delete(previous);
					}
					return updated;
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(
		ProductImageService,
		ProductImageService.make,
	).pipe(Layer.provide([ProductsService.layer, StorageService.layer]));
}
