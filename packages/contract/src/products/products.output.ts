import { z } from "zod";

import { pageFields } from "../common/pagination.js";

const example = {
	id: "3f2b8c1a-9d4e-4f6a-8b2c-1e5d7a9c0b34",
	name: "Mechanical keyboard",
	description: "A compact keyboard with tactile switches",
	priceCents: 8900,
	stock: 12,
	createdAt: new Date("2026-01-01T00:00:00.000Z"),
};

export const productSchema = z
	.object({
		id: z.uuid(),
		name: z.string(),
		description: z.string(),
		priceCents: z.number().int().min(0),
		stock: z.number().int().min(0),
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

export type Product = z.infer<typeof productSchema>;
