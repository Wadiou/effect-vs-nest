import { createFileRoute, Outlet } from "@tanstack/react-router";

import { localizedRedirect } from "@/i18n/navigation";

// the pages under this one need an account
export const Route = createFileRoute("/{-$locale}/_authed")({
	beforeLoad: ({ context, location }) => {
		if (!context.session) {
			// oxlint-disable-next-line typescript/only-throw-error -- how the router redirects
			throw localizedRedirect({
				to: "/login",
				// sign-in opens this page again afterwards
				search: { redirect: location.href },
			});
		}
	},
	component: Outlet,
});
