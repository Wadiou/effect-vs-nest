CREATE TABLE "storage_upload" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"created_by" text,
	"object_key" text NOT NULL UNIQUE,
	"status" text DEFAULT 'pending' NOT NULL,
	"expected_content_type" text NOT NULL,
	"expected_content_length" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "product" ADD COLUMN "image_key" text;--> statement-breakpoint
ALTER TABLE "storage_upload" ADD CONSTRAINT "storage_upload_created_by_user_id_fkey" FOREIGN KEY ("created_by") REFERENCES "user"("id") ON DELETE SET NULL;