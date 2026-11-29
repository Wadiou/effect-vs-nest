import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "@repo/shared/i18n";
import { defineLocaleConfig } from "@wadiou/tanstack-i18n";
import { acceptLanguage, cookie } from "@wadiou/tanstack-i18n/adapters";

export const config = defineLocaleConfig({
	locales: SUPPORTED_LOCALES,
	defaultLocale: DEFAULT_LOCALE,
	url: { prefix: "as-needed" },
	adapters: {
		// the backends read the same cookie, so their messages follow
		persist: [cookie({ name: "LOCALE" })],
		infer: [acceptLanguage()],
	},
});
