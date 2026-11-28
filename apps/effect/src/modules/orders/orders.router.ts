import { handlerGen } from "@orpc/effect";

import { translatedSuccess } from "@/http/i18n/success.js";
import { authed } from "@/http/orpc.js";

import { OrdersService } from "./management/orders.service.js";

// every route here needs a session

export const create = authed().orders.create.handler(
	handlerGen(function* handler({ context, input }) {
		const orders = yield* OrdersService;
		const order = yield* orders.create(context.user.id, input.items);
		return yield* translatedSuccess(context, order, "ORDER_PLACED");
	}),
);

export const list = authed().orders.list.handler(
	handlerGen(function* handler({ context, input }) {
		const orders = yield* OrdersService;
		const page = yield* orders.list(context.user.id, input);
		return yield* translatedSuccess(context, page);
	}),
);

export const get = authed().orders.get.handler(
	handlerGen(function* handler({ context, input }) {
		const orders = yield* OrdersService;
		const order = yield* orders.get(context.user.id, input.id);
		return yield* translatedSuccess(context, order);
	}),
);

export const cancel = authed().orders.cancel.handler(
	handlerGen(function* handler({ context, input }) {
		const orders = yield* OrdersService;
		const order = yield* orders.cancel(context.user.id, input.id);
		return yield* translatedSuccess(context, order, "ORDER_CANCELLED");
	}),
);
