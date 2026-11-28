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

export { customErrorStatus } from "./common/errors.js";
export * from "./orders/orders.schema.js";
export * from "./products/products.schema.js";
