import { oc } from "@orpc/contract";
import { openapi } from "@orpc/openapi";

import { paginationInput } from "../common/pagination.js";
import { wrappedError, wrappedResponse } from "../utils/response.schema.js";
import { createOrderInput, orderIdInput } from "./orders.input.js";
import { orderPageSchema, orderSchema } from "./orders.output.js";

const tags = ["Orders"];
const unauthorized = wrappedError("Must be logged in", "UNAUTHORIZED");
const notFound = wrappedError("Order not found", "ORDER_NOT_FOUND");

export const ordersContract = oc.meta(openapi({ prefix: "/orders" })).router({
	create: oc
		.meta(openapi({ method: "POST", path: "/", summary: "Place Order", tags }))
		.input(createOrderInput)
		.errors({
			UNAUTHORIZED: unauthorized,
			NOT_FOUND: wrappedError("Product not found", "PRODUCT_NOT_FOUND"),
			CONFLICT: wrappedError("Not enough stock", "OUT_OF_STOCK"),
		})
		.output(wrappedResponse(orderSchema)),

	list: oc
		.meta(
			openapi({ method: "GET", path: "/", summary: "List My Orders", tags }),
		)
		.input(paginationInput)
		.errors({
			UNAUTHORIZED: unauthorized,
		})
		.output(wrappedResponse(orderPageSchema)),

	get: oc
		.meta(openapi({ method: "GET", path: "/{id}", summary: "Get Order", tags }))
		.input(orderIdInput)
		.errors({
			UNAUTHORIZED: unauthorized,
			NOT_FOUND: notFound,
		})
		.output(wrappedResponse(orderSchema)),

	cancel: oc
		.meta(
			openapi({
				method: "POST",
				path: "/{id}/cancel",
				summary: "Cancel Order",
				tags,
			}),
		)
		.input(orderIdInput)
		.errors({
			UNAUTHORIZED: unauthorized,
			NOT_FOUND: notFound,
			CONFLICT: wrappedError(
				"This order can't be cancelled",
				"ORDER_NOT_CANCELLABLE",
			),
		})
		.output(wrappedResponse(orderSchema)),
});
