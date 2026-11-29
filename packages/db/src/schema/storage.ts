import { UPLOAD_STATUSES } from "@repo/shared/storage";
import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { user } from "./auth.js";

// every upload: who started it, where the file goes and how far it got
export const storageUpload = pgTable("storage_upload", {
	id: uuid("id").defaultRandom().primaryKey(),
	createdBy: text("created_by").references(() => user.id, {
		onDelete: "set null",
	}),
	objectKey: text("object_key").notNull().unique(),
	status: text("status", { enum: UPLOAD_STATUSES })
		.default("pending")
		.notNull(),
	expectedContentType: text("expected_content_type").notNull(),
	expectedContentLength: integer("expected_content_length").notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
	completedAt: timestamp("completed_at", { withTimezone: true }),
	createdAt: timestamp("created_at", { withTimezone: true })
		.defaultNow()
		.notNull(),
});
