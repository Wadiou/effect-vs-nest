import {
	DEFAULT_LOCALE,
	SUPPORTED_LOCALES,
	type SupportedLocale,
} from "@repo/shared/i18n";
import { defineLocaleConfig } from "@wadiou/tanstack-i18n";
import { acceptLanguage, cookie, custom } from "@wadiou/tanstack-i18n/adapters";

import { authClients } from "@/lib/auth/client";
import { backendFromCookies, getBackend } from "@/lib/backend";

export const config = defineLocaleConfig({
	locales: SUPPORTED_LOCALES,
	defaultLocale: DEFAULT_LOCALE,
	url: { prefix: "as-needed" },
	adapters: {
		persist: [
			// the backends read the same cookie, so their messages follow
			cookie({ name: "LOCALE" }),
			// the account's saved language, for a browser without the cookie
			custom<SupportedLocale>({
				server: {
					read: async (ctx) => {
						try {
							const { data } = await authClients[
								backendFromCookies(ctx.cookieHeader)
							].getSession({
								fetchOptions: { headers: { cookie: ctx.cookieHeader } },
							});
							return data?.user.locale ?? null;
						} catch {
							return null;
						}
					},
					write: async (locale, ctx) => {
						const cookies = ctx.request.headers.get("cookie") ?? "";
						try {
							await authClients[backendFromCookies(cookies)].updateUser(
								{ locale },
								{ headers: { cookie: cookies } },
							);
						} catch {
							// signed out or unreachable: the cookie still keeps it
						}
					},
				},
				client: {
					read: async () => {
						try {
							const { data } = await authClients[getBackend()].getSession();
							return data?.user.locale ?? null;
						} catch {
							return null;
						}
					},
					write: (locale) => {
						void authClients[getBackend()].updateUser({ locale }).catch(() => {
							// signed out or unreachable: the cookie still keeps it
						});
					},
				},
			}),
		],
		infer: [acceptLanguage()],
	},
});
