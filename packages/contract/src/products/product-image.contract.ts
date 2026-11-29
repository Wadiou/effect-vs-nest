import { oc } from "@orpc/contract";
import { openapi } from "@orpc/openapi";
import { z } from "zod";

import { wrappedError, wrappedResponse } from "../utils/response.schema.js";
import {
	completeProductImageInput,
	initiateProductImageInput,
} from "./products.input.js";
import { productImageUploadSchema, productSchema } from "./products.output.js";

const tags = ["Products"];
const unauthorized = wrappedError("Must be logged in", "UNAUTHORIZED");

export const productImageContract = {
	initiate: oc
		.meta(
			openapi({
				method: "POST",
				path: "/{id}/image",
				summary: "Start Picture Upload",
				tags,
			}),
		)
		.input(initiateProductImageInput)
		.errors({
			UNAUTHORIZED: unauthorized,
			FORBIDDEN: wrappedError("Admins only", "FORBIDDEN"),
			NOT_FOUND: wrappedError("Product not found", "PRODUCT_NOT_FOUND"),
		})
		.output(wrappedResponse(productImageUploadSchema)),

	complete: oc
		.meta(
			openapi({
				method: "POST",
				path: "/{id}/image/complete",
				summary: "Complete Picture Upload",
				tags,
			}),
		)
		.input(completeProductImageInput)
		.errors({
			UNAUTHORIZED: unauthorized,
			FORBIDDEN: {
				message: "Not allowed",
				data: z.object({ code: z.enum(["FORBIDDEN", "UPLOAD_FORBIDDEN"]) }),
			},
			NOT_FOUND: {
				message: "Not found",
				data: z.object({
					code: z.enum(["PRODUCT_NOT_FOUND", "UPLOAD_NOT_FOUND"]),
				}),
			},
			BAD_REQUEST: {
				message: "The upload was refused",
				data: z.object({
					code: z.enum(["UPLOAD_VALIDATION_FAILED", "UPLOAD_EXPIRED"]),
				}),
			},
		})
		.output(wrappedResponse(productSchema)),
};
