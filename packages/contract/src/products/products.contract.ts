import { oc } from "@orpc/contract";
import { openapi } from "@orpc/openapi";

import { wrappedError, wrappedResponse } from "../utils/response.schema.js";
import { productImageContract } from "./product-image.contract.js";
import {
	createProductInput,
	listProductsInput,
	productIdInput,
	updateProductInput,
} from "./products.input.js";
import { productPageSchema, productSchema } from "./products.output.js";

const tags = ["Products"];
const unauthorized = wrappedError("Must be logged in", "UNAUTHORIZED");
const forbidden = wrappedError("Admins only", "FORBIDDEN");
const notFound = wrappedError("Product not found", "PRODUCT_NOT_FOUND");

export const productsContract = oc
	.meta(openapi({ prefix: "/products" }))
	.router({
		list: oc
			.meta(
				openapi({ method: "GET", path: "/", summary: "List Products", tags }),
			)
			.input(listProductsInput)
			.output(wrappedResponse(productPageSchema)),

		get: oc
			.meta(
				openapi({ method: "GET", path: "/{id}", summary: "Get Product", tags }),
			)
			.input(productIdInput)
			.errors({
				NOT_FOUND: notFound,
			})
			.output(wrappedResponse(productSchema)),

		create: oc
			.meta(
				openapi({ method: "POST", path: "/", summary: "Create Product", tags }),
			)
			.input(createProductInput)
			.errors({
				UNAUTHORIZED: unauthorized,
				FORBIDDEN: forbidden,
			})
			.output(wrappedResponse(productSchema)),

		update: oc
			.meta(
				openapi({
					method: "PATCH",
					path: "/{id}",
					summary: "Update Product",
					tags,
				}),
			)
			.input(updateProductInput)
			.errors({
				UNAUTHORIZED: unauthorized,
				FORBIDDEN: forbidden,
				NOT_FOUND: notFound,
			})
			.output(wrappedResponse(productSchema)),

		image: productImageContract,
	});
