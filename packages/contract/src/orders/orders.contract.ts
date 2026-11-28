import { oc } from "@orpc/contract";
import { openapi } from "@orpc/openapi";
import { z } from "zod";

import { unauthorized } from "../common/errors.js";
import { paginated, paginationInput } from "../common/pagination.js";
import {
	createOrderInput,
	orderIdInput,
	orderSchema,
} from "./orders.schema.js";

const notFound = { NOT_FOUND: { message: "Order not found" } };

export const ordersContract = oc
	.meta(openapi({ prefix: "/orders", tags: ["Orders"] }))
	.router({
		create: oc
			.meta(openapi({ method: "POST", path: "/" }))
			.input(createOrderInput)
			.errors({
				...unauthorized,
				NOT_FOUND: {
					message: "Product not found",
					data: z.object({ productId: z.uuid() }),
				},
				OUT_OF_STOCK: {
					message: "Not enough stock",
					data: z.object({
						productId: z.uuid(),
						available: z.number().int().min(0),
					}),
				},
				RATE_LIMITED: {
					message: "Too many orders, try again shortly",
					data: z.object({ retryAfterSeconds: z.number().int().min(1) }),
				},
			})
			.output(orderSchema),

		list: oc
			.meta(openapi({ method: "GET", path: "/" }))
			.input(paginationInput)
			.errors(unauthorized)
			.output(paginated(orderSchema)),

		get: oc
			.meta(openapi({ method: "GET", path: "/{id}" }))
			.input(orderIdInput)
			.errors({ ...unauthorized, ...notFound })
			.output(orderSchema),

		cancel: oc
			.meta(openapi({ method: "POST", path: "/{id}/cancel" }))
			.input(orderIdInput)
			.errors({
				...unauthorized,
				...notFound,
				NOT_CANCELLABLE: { message: "This order can't be cancelled" },
			})
			.output(orderSchema),
	});
