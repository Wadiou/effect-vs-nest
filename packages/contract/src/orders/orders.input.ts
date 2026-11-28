import { z } from "zod";

export const createOrderInput = z.object({
	items: z
		.array(
			z.object({
				productId: z.uuid(),
				quantity: z.number().int().min(1).max(99),
			}),
		)
		.min(1)
		.max(50)
		.refine(
			(items) => new Set(items.map((i) => i.productId)).size === items.length,
			"Each product can appear only once",
		),
});

export const orderIdInput = z.object({ id: z.uuid() });

export type CreateOrderInput = z.infer<typeof createOrderInput>;
