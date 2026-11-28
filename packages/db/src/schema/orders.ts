import {
	index,
	integer,
	pgEnum,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uuid,
} from "drizzle-orm/pg-core";

import { user } from "./auth.js";
import { product } from "./products.js";

export const orderStatus = pgEnum("order_status", ["placed", "cancelled"]);

export const order = pgTable(
	"order",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		status: orderStatus("status").default("placed").notNull(),
		totalCents: integer("total_cents").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.defaultNow()
			.notNull(),
	},
	(table) => [index("order_user_id_idx").on(table.userId, table.createdAt)],
);

export const orderItem = pgTable(
	"order_item",
	{
		orderId: uuid("order_id")
			.notNull()
			.references(() => order.id, { onDelete: "cascade" }),
		productId: uuid("product_id")
			.notNull()
			.references(() => product.id),
		quantity: integer("quantity").notNull(),
		// copied at purchase, so later price changes leave old orders alone
		unitPriceCents: integer("unit_price_cents").notNull(),
	},
	(table) => [primaryKey({ columns: [table.orderId, table.productId] })],
);
