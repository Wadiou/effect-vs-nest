import { z } from "zod";

export const orderStatusSchema = z.enum(["placed", "cancelled"]);

export const orderItemSchema = z.object({
	productId: z.uuid(),
	productName: z.string(),
	quantity: z.number().int().min(1),
	unitPriceCents: z.number().int().min(0),
});

export const orderSchema = z.object({
	id: z.uuid(),
	status: orderStatusSchema,
	totalCents: z.number().int().min(0),
	createdAt: z.iso.datetime(),
	items: z.array(orderItemSchema),
});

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

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type Order = z.infer<typeof orderSchema>;
