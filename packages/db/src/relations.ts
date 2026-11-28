import { defineRelations } from "drizzle-orm";

import * as schema from "./schema/index.js";

export const relations = defineRelations(schema, (r) => ({
	order: {
		items: r.many.orderItem(),
	},
	orderItem: {
		product: r.one.product({
			from: r.orderItem.productId,
			to: r.product.id,
			optional: false,
		}),
		order: r.one.order({
			from: r.orderItem.orderId,
			to: r.order.id,
			optional: false,
		}),
	},
}));
