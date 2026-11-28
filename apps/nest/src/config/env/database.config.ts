import { z } from "zod";

export const databaseConfigSchema = z
	.object({ DATABASE_URL: z.url() })
	.transform((env) => ({ url: env.DATABASE_URL }));
