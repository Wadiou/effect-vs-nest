import { z } from "zod";

export const redisConfigSchema = z
	.object({ REDIS_URL: z.url() })
	.transform((env) => ({ url: env.REDIS_URL }));
