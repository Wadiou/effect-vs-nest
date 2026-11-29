import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { AuthForm } from "@/components/auth/auth-form";
import { localizedRedirect } from "@/i18n/navigation";
import { redirectSearchSchema } from "@/lib/auth/redirect";

export const Route = createFileRoute("/{-$locale}/signup")({
	validateSearch: z.object({ redirect: redirectSearchSchema }),
	beforeLoad: ({ context }) => {
		if (context.session) {
			// oxlint-disable-next-line typescript/only-throw-error -- how the router redirects
			throw localizedRedirect({ to: "/" });
		}
	},
	component: SignupPage,
});

function SignupPage() {
	const { redirect } = Route.useSearch();
	return <AuthForm mode="signup" redirect={redirect} />;
}
