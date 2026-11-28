import { oc } from "@orpc/contract";
import { openapi } from "@orpc/openapi";

import { forbidden } from "../common/errors.js";
import { paginated } from "../common/pagination.js";
import {
	createProductInput,
	listProductsInput,
	productIdInput,
	productSchema,
	updateProductInput,
} from "./products.schema.js";

const notFound = { NOT_FOUND: { message: "Product not found" } };

export const productsContract = oc
	.meta(openapi({ prefix: "/products", tags: ["Products"] }))
	.router({
		list: oc
			.meta(openapi({ method: "GET", path: "/" }))
			.input(listProductsInput)
			.output(paginated(productSchema)),

		get: oc
			.meta(openapi({ method: "GET", path: "/{id}" }))
			.input(productIdInput)
			.errors(notFound)
			.output(productSchema),

		create: oc
			.meta(openapi({ method: "POST", path: "/" }))
			.input(createProductInput)
			.errors(forbidden)
			.output(productSchema),

		update: oc
			.meta(openapi({ method: "PATCH", path: "/{id}" }))
			.input(updateProductInput)
			.errors({ ...forbidden, ...notFound })
			.output(productSchema),
	});
