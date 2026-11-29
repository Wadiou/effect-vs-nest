import { z } from "zod";

import { pageFields } from "../common/pagination.js";

const example = {
	id: "3f2b8c1a-9d4e-4f6a-8b2c-1e5d7a9c0b34",
	name: "Mechanical keyboard",
	description: "A compact keyboard with tactile switches",
	priceCents: 8900,
	stock: 12,
	imageKey: "products/7d1f0c9e-4b2a-4c8d-9e1f-2a3b4c5d6e7f.png",
	createdAt: new Date("2026-01-01T00:00:00.000Z"),
};

export const productSchema = z
	.object({
		id: z.uuid(),
		name: z.string(),
		description: z.string(),
		priceCents: z.number().int().min(0),
		stock: z.number().int().min(0),
		imageKey: z.string().nullable(),
		createdAt: z.date(),
	})
	.meta({
		title: "Product",
		description: "A product of the shop",
		examples: [example],
	});

export const productPageSchema = z
	.object({ items: z.array(productSchema), ...pageFields })
	.meta({
		title: "Product Page",
		description: "One page of products",
		examples: [{ items: [example], total: 1, page: 1, pageSize: 12 }],
	});

export const productImageUploadSchema = z
	.object({
		uploadId: z.uuid(),
		uploadUrl: z.url(),
		requiredHeaders: z.record(z.string(), z.string()),
	})
	.meta({
		title: "Product Image Upload",
		description: "Where to send the picture, and the headers to send with it",
		examples: [
			{
				uploadId: "7d1f0c9e-4b2a-4c8d-9e1f-2a3b4c5d6e7f",
				uploadUrl: "http://localhost:7080/shop/products/picture.png",
				requiredHeaders: { "Content-Type": "image/png" },
			},
		],
	});

export type ProductImageUpload = z.infer<typeof productImageUploadSchema>;
export type Product = z.infer<typeof productSchema>;
