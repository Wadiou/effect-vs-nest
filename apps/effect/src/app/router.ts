import {
	cancel,
	create as createOrder,
	get as getOrder,
	list as listOrders,
} from "@/modules/orders/orders.router.js";
import {
	create,
	get,
	list,
	update,
} from "@/modules/products/products.router.js";

// the procedures answered by this app, shaped like the contract
export const router = {
	products: { list, get, create, update },
	orders: { create: createOrder, list: listOrders, get: getOrder, cancel },
};
