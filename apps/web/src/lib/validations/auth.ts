import { useTranslations } from "use-intl";
import { z } from "zod";

// the same fields for both forms; signing in does not use the name
export function useAuthSchema(mode: "login" | "signup") {
	const t = useTranslations("auth.errors");
	const signUp = mode === "signup";

	return z.object({
		name: signUp ? z.string().trim().min(1, t("name")) : z.string(),
		email: z.email(t("email")),
		// Better Auth refuses shorter passwords
		password: signUp
			? z.string().min(8, t("passwordShort"))
			: z.string().min(1, t("password")),
	});
}
