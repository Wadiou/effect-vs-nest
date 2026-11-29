import type { WebMessages } from "@repo/i18n/web/en";
import type { SupportedLocale } from "@repo/shared/i18n";

const loaders = {
	en: async () => import("@repo/i18n/web/en"),
	fr: async () => import("@repo/i18n/web/fr"),
	ar: async () => import("@repo/i18n/web/ar"),
} as const satisfies Record<SupportedLocale, () => Promise<unknown>>;

// only the language in use is downloaded
export async function loadMessages(
	locale: SupportedLocale,
): Promise<WebMessages> {
	const { default: messages } = await loaders[locale]();
	return messages;
}
