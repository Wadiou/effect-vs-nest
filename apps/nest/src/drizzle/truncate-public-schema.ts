import type { DrizzleService } from "./drizzle.service.js";

export const TRUNCATE_PUBLIC_SCHEMA_SQL = `
  DO $$ DECLARE
    r RECORD;
  BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
      EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
    END LOOP;
  END $$;
`;

/** Empties every table. For tests only. */
export async function truncatePublicSchema(
	drizzle: DrizzleService,
): Promise<void> {
	if (process.env.NODE_ENV !== "test") {
		throw new Error("truncatePublicSchema runs in tests only");
	}
	await drizzle.db.execute(TRUNCATE_PUBLIC_SCHEMA_SQL);
}
