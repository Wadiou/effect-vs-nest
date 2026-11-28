import { oc } from "@orpc/contract";
import { populateRouterContractOpenAPIPaths } from "@orpc/openapi";

import { ordersContract } from "./orders/orders.contract.js";
import { productsContract } from "./products/products.contract.js";

export const contract = populateRouterContractOpenAPIPaths(
	oc.router({
		products: productsContract,
		orders: ordersContract,
	}),
);

export type Contract = typeof contract;

export * from "./orders/orders.input.js";
export * from "./orders/orders.output.js";
export * from "./products/products.input.js";
export * from "./products/products.output.js";
export * from "./utils/response.schema.js";
