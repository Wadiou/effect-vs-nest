import { z } from "zod";

// query strings arrive as text, so numbers are coerced
export const paginationInput = z.object({
	page: z.coerce.number().int().min(1).default(1),
	pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export const paginated = <T extends z.ZodType>(item: T) =>
	z.object({
		items: z.array(item),
		total: z.number().int().min(0),
		page: z.number().int().min(1),
		pageSize: z.number().int().min(1),
	});
