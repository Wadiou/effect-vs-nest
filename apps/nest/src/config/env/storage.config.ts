import { z } from "zod";

export const storageConfigSchema = z
	.object({
		S3_ENDPOINT: z.url(),
		S3_ACCESS_KEY_ID: z.string().min(1),
		S3_SECRET_ACCESS_KEY: z.string().min(1),
		S3_BUCKET: z.string().min(1),
	})
	.transform((env) => ({
		endpoint: env.S3_ENDPOINT,
		accessKeyId: env.S3_ACCESS_KEY_ID,
		secretAccessKey: env.S3_SECRET_ACCESS_KEY,
		bucket: env.S3_BUCKET,
	}));
