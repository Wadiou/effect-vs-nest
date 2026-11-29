import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const product = pgTable("product", {
	id: uuid("id").defaultRandom().primaryKey(),
	name: text("name").notNull(),
	description: text("description").notNull(),
	priceCents: integer("price_cents").notNull(),
	stock: integer("stock").notNull(),
	// the picture in storage. Null shows the drawing
	imageKey: text("image_key"),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
});
