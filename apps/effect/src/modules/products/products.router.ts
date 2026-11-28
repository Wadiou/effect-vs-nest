import { handlerGen } from "@orpc/effect";

import { translatedSuccess } from "@/http/i18n/success.js";
import { anonymous, authed } from "@/http/orpc.js";

import { ProductsService } from "./management/products.service.js";

export const list = anonymous.products.list.handler(
	handlerGen(function* handler({ context, input }) {
		const products = yield* ProductsService;
		return yield* translatedSuccess(context, yield* products.list(input));
	}),
);

export const get = anonymous.products.get.handler(
	handlerGen(function* handler({ context, input }) {
		const products = yield* ProductsService;
		return yield* translatedSuccess(context, yield* products.get(input.id));
	}),
);

export const create = authed(["admin"]).products.create.handler(
	handlerGen(function* handler({ context, input }) {
		const products = yield* ProductsService;
		const product = yield* products.create(input);
		return yield* translatedSuccess(context, product, "PRODUCT_CREATED");
	}),
);

export const update = authed(["admin"]).products.update.handler(
	handlerGen(function* handler({ context, input }) {
		const products = yield* ProductsService;
		const product = yield* products.update(input);
		return yield* translatedSuccess(context, product, "PRODUCT_UPDATED");
	}),
);
