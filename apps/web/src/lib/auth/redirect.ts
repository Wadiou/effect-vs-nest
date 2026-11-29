import { z } from "zod";

// where to go after signing in: only a path of this site, so a crafted link can't leave it
export const redirectSearchSchema = z
	.string()
	.regex(/^\/(?!\/)/u)
	.optional()
	.catch(undefined);
