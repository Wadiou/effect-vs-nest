import { isValidLocale } from "@repo/shared/i18n";
import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";

// every page lives under an optional language prefix, like /fr
export const Route = createFileRoute("/{-$locale}")({
	beforeLoad: ({ params }) => {
		if (params.locale !== undefined && !isValidLocale(params.locale)) {
			// oxlint-disable-next-line typescript/only-throw-error -- how the router reports a 404
			throw notFound();
		}
	},
	component: Outlet,
});
