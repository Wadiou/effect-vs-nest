import {
	cancel,
	create as createOrder,
	get as getOrder,
	list as listOrders,
} from "@/modules/orders/orders.router.js";
import {
	completeImage,
	create,
	get,
	initiateImage,
	list,
	update,
} from "@/modules/products/products.router.js";

// the procedures answered by this app, shaped like the contract
export const router = {
	products: {
		list,
		get,
		create,
		update,
		image: { initiate: initiateImage, complete: completeImage },
	},
	orders: { create: createOrder, list: listOrders, get: getOrder, cancel },
};
