import { IMAGE_CONTENT_TYPES } from "@repo/shared/storage";
import { z } from "zod";

import type { apis } from "./api";
import type { Backend } from "./backend";

export class StorageRefusedError extends Error {
	override name = "StorageRefusedError";
}

// asks for a link, sends the file to storage, then has the backend check and keep it
export async function uploadPicture(
	api: (typeof apis)[Backend],
	productId: string,
	file: File,
) {
	const { data } = await api.products.image.initiate.call({
		id: productId,
		contentType: z.enum(IMAGE_CONTENT_TYPES).parse(file.type),
		contentLength: file.size,
	});
	const sent = await fetch(data.uploadUrl, {
		method: "PUT",
		headers: data.requiredHeaders,
		body: file,
	});
	if (!sent.ok) {
		throw new StorageRefusedError();
	}
	await api.products.image.complete.call({
		id: productId,
		uploadId: data.uploadId,
	});
}
