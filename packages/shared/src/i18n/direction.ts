import type { SupportedLocale } from "./locales.js";

// the `dir` of each language, for the web client and emails
export const LOCALE_TEXT_DIRECTION = {
	en: "ltr",
	fr: "ltr",
	ar: "rtl",
} as const satisfies Record<SupportedLocale, "ltr" | "rtl">;
