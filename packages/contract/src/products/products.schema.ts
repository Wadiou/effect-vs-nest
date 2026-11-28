import { z } from "zod";

import { paginationInput } from "../common/pagination.js";

export const productSchema = z.object({
	id: z.uuid(),
	name: z.string(),
	description: z.string(),
	priceCents: z.number().int().min(0),
	stock: z.number().int().min(0),
	createdAt: z.iso.datetime(),
});

export const listProductsInput = paginationInput.extend({
	search: z.string().trim().max(100).optional(),
});

export const productIdInput = z.object({ id: z.uuid() });

export const createProductInput = z.object({
	name: z.string().trim().min(1).max(120),
	description: z.string().trim().max(2000),
	priceCents: z.number().int().min(0).max(10_000_000),
	stock: z.number().int().min(0).max(1_000_000),
});

export const updateProductInput = createProductInput
	.partial()
	.extend({ id: z.uuid() });

export type Product = z.infer<typeof productSchema>;
