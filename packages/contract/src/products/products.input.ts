import { z } from "zod";

import { paginationInput } from "../common/pagination.js";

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

export type ListProductsInput = z.infer<typeof listProductsInput>;
export type CreateProductInput = z.infer<typeof createProductInput>;
export type UpdateProductInput = z.infer<typeof updateProductInput>;
