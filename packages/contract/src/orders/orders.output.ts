import { z } from "zod";

import { pageFields } from "../common/pagination.js";

const example = {
	id: "9a1c4e7b-2d5f-4a8c-9e3b-6f0d1c2b3a45",
	status: "placed",
	totalCents: 17_800,
	createdAt: new Date("2026-01-01T00:00:00.000Z"),
	items: [
		{
			productId: "3f2b8c1a-9d4e-4f6a-8b2c-1e5d7a9c0b34",
			productName: "Mechanical keyboard",
			quantity: 2,
			unitPriceCents: 8900,
		},
	],
};

export const orderStatusSchema = z.enum(["placed", "cancelled"]);

export const orderItemSchema = z.object({
	productId: z.uuid(),
	productName: z.string(),
	quantity: z.number().int().min(1),
	unitPriceCents: z.number().int().min(0),
});

export const orderSchema = z
	.object({
		id: z.uuid(),
		status: orderStatusSchema,
		totalCents: z.number().int().min(0),
		createdAt: z.date(),
		items: z.array(orderItemSchema),
	})
	.meta({
		title: "Order",
		description: "An order with the prices paid for its items",
		examples: [example],
	});

export const orderPageSchema = z
	.object({ items: z.array(orderSchema), ...pageFields })
	.meta({
		title: "Order Page",
		description: "One page of orders",
		examples: [{ items: [example], total: 1, page: 1, pageSize: 12 }],
	});

export type OrderStatus = z.infer<typeof orderStatusSchema>;
export type Order = z.infer<typeof orderSchema>;
