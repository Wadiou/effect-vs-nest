import type { WebMessages } from "@repo/i18n/web/en";
import { LOCALE_TEXT_DIRECTION, type SupportedLocale } from "@repo/shared/i18n";
import { DirectionProvider } from "@repo/ui/components/direction";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
	useMatch,
} from "@tanstack/react-router";
import { IntlProvider } from "use-intl";

import { AdminHeader } from "@/components/layout/admin-header";
import { Header } from "@/components/layout/header";
import { loadMessages } from "@/i18n/load-messages";
import { LocaleProvider } from "@/i18n/provider";
import { sessionQueryOptions } from "@/lib/auth/session";
import { getBackend } from "@/lib/backend";
import { getLocale } from "@/locale";

import styles from "@/styles.css?url";

export const Route = createRootRouteWithContext<{
	queryClient: QueryClient;
}>()({
	beforeLoad: async ({ context }) => {
		const locale: SupportedLocale = await getLocale();
		const messages: WebMessages = await loadMessages(locale);
		const backend = getBackend();
		// read once and kept; signing in or out removes it
		const session = await context.queryClient.query({
			...sessionQueryOptions(backend),
			staleTime: "static",
		});
		return { locale, messages, backend, session };
	},
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: "Effect vs Nest" },
		],
		links: [{ rel: "stylesheet", href: styles }],
	}),
	component: RootDocument,
});

function RootDocument() {
	const { locale, messages } = Route.useRouteContext();
	const direction = LOCALE_TEXT_DIRECTION[locale];
	// the admin area has its own header
	const admin = useMatch({
		from: "/{-$locale}/_authed/admin",
		shouldThrow: false,
	});

	return (
		<html lang={locale} dir={direction}>
			<head>
				<HeadContent />
			</head>
			<body className="text-sm">
				<IntlProvider locale={locale} messages={messages} timeZone="UTC">
					<DirectionProvider direction={direction}>
						<LocaleProvider>
							{admin ? <AdminHeader /> : <Header />}
							<Outlet />
						</LocaleProvider>
					</DirectionProvider>
				</IntlProvider>
				<Scripts />
			</body>
		</html>
	);
}
