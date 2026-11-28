import { z } from "zod";

export const authConfigSchema = z
	.object({ BETTER_AUTH_SECRET: z.string().min(32) })
	.transform((env) => ({ secret: env.BETTER_AUTH_SECRET }));
