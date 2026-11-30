import { z } from "zod";

export const emailConfigSchema = z
	.object({
		SMTP_HOST: z.string().min(1),
		SMTP_PORT: z.coerce.number().int().positive(),
		// the part after the @ of the sender address
		EMAIL_DOMAIN: z.string().min(1),
	})
	.transform((env) => ({
		host: env.SMTP_HOST,
		port: env.SMTP_PORT,
		domain: env.EMAIL_DOMAIN,
	}));
