import { z } from "zod";

export const env = z
	.object({
		VITE_NEST_URL: z.url(),
		VITE_EFFECT_URL: z.url(),
		// where uploaded pictures are read from: the bucket
		VITE_STORAGE_URL: z.url(),
	})
	.parse(import.meta.env);
