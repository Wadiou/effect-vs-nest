import type { ImageContentType } from "@repo/shared/storage";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createTestApp, type TestApp } from "../../helpers/test-app.js";

// the first bytes of a real PNG
const PNG = Uint8Array.from(
	atob(
		"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpE0gAAAABJRU5ErkJggg==",
	),
	(char) => char.codePointAt(0) ?? 0,
);

const publicUrl = (imageKey: string | null) =>
	`${process.env.S3_ENDPOINT}/${process.env.S3_BUCKET}/${imageKey}`;

describe("product picture", () => {
	let testApp: TestApp;
	let admin: Headers;
	let productId: string;

	beforeAll(async () => {
		testApp = await createTestApp();
		admin = await testApp.login("admin");
		const { data } = await testApp.client(admin).products.create({
			name: "Mug",
			description: "A mug",
			priceCents: 1400,
			stock: 4,
		});
		productId = data.id;
	});

	afterAll(async () => {
		await testApp.close();
	});

	const image = (session = admin) => testApp.client(session).products.image;

	const initiate = async (
		bytes: Uint8Array<ArrayBuffer>,
		contentType: ImageContentType = "image/png",
	) => {
		const { data } = await image().initiate({
			id: productId,
			contentType,
			contentLength: bytes.byteLength,
		});
		return data;
	};

	const send = async (
		upload: Awaited<ReturnType<typeof initiate>>,
		bytes: Uint8Array<ArrayBuffer>,
		headers = upload.requiredHeaders,
	) => fetch(upload.uploadUrl, { method: "PUT", headers, body: bytes });

	const complete = async (uploadId: string, session = admin) =>
		image(session).complete({ id: productId, uploadId });

	it("saves the picture, and a new one removes the old file", async () => {
		const first = await initiate(PNG);
		await send(first, PNG);
		const saved = await complete(first.uploadId);
		const second = await initiate(PNG);
		await send(second, PNG);
		const replaced = await complete(second.uploadId);

		const old = await fetch(publicUrl(saved.data.imageKey));
		const current = await fetch(publicUrl(replaced.data.imageKey));

		expect(saved.message).toBe("Picture saved.");
		expect(old.status).toBe(404);
		expect(current.headers.get("content-type")).toBe("image/png");
	});

	it("refuses another type or size at the storage", async () => {
		const upload = await initiate(PNG);

		const otherType = await send(upload, PNG, { "Content-Type": "text/html" });
		const otherSize = await send(upload, new Uint8Array(PNG.byteLength + 1));

		expect(otherType.status).toBe(403);
		expect(otherSize.status).toBe(403);
	});

	it("refuses a file that is not the picture it says it is", async () => {
		const bytes = new TextEncoder().encode("<script>alert(1)</script>");
		const upload = await initiate(bytes);
		await send(upload, bytes);

		await expect(complete(upload.uploadId)).rejects.toMatchObject({
			data: { code: "UPLOAD_VALIDATION_FAILED" },
		});
		const left = await fetch(upload.uploadUrl.split("?")[0] ?? "");
		expect(left.status).toBe(404);
	});

	it("refuses to complete before the file arrived", async () => {
		const upload = await initiate(PNG);

		await expect(complete(upload.uploadId)).rejects.toMatchObject({
			data: { code: "UPLOAD_VALIDATION_FAILED" },
		});
	});

	it("lets only the admin who started an upload complete it", async () => {
		const upload = await initiate(PNG);
		const other = await testApp.login("admin");

		await expect(complete(upload.uploadId, other)).rejects.toMatchObject({
			data: { code: "UPLOAD_FORBIDDEN" },
		});
	});

	it("keeps customers out", async () => {
		const customer = await testApp.login();

		await expect(
			image(customer).initiate({
				id: productId,
				contentType: "image/png",
				contentLength: PNG.byteLength,
			}),
		).rejects.toMatchObject({ data: { code: "FORBIDDEN" } });
	});
});
