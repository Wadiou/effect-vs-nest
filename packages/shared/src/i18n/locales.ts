export const SUPPORTED_LOCALES = ["en", "fr", "ar"] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: SupportedLocale = "en";

export const isValidLocale = (value: string): value is SupportedLocale =>
	SUPPORTED_LOCALES.some((locale) => locale === value);
