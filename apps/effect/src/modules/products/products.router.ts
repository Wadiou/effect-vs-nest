import { handlerGen } from "@orpc/effect";

import { translatedSuccess } from "@/http/i18n/success.js";
import { anonymous, authed } from "@/http/orpc.js";

import { ProductImageService } from "./image/product-image.service.js";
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

export const initiateImage = authed(["admin"]).products.image.initiate.handler(
	handlerGen(function* handler({ context, input }) {
		const images = yield* ProductImageService;
		const upload = yield* images.initiate(context.user.id, input);
		return yield* translatedSuccess(context, upload, "UPLOAD_INITIATED");
	}),
);

export const completeImage = authed(["admin"]).products.image.complete.handler(
	handlerGen(function* handler({ context, input }) {
		const images = yield* ProductImageService;
		const product = yield* images.complete(
			context.user.id,
			input.id,
			input.uploadId,
		);
		return yield* translatedSuccess(context, product, "UPLOAD_COMPLETED");
	}),
);
