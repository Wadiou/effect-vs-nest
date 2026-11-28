import {
	DEFAULT_LOCALE,
	isValidLocale,
	type SupportedLocale,
} from "@repo/shared/i18n";

// the locale cookie the web app sets, as Better Auth reads it
const LOCALE_COOKIE = /(?:^|;\s*)LOCALE=(?<locale>[^;]+)/u;

const fromAcceptLanguage = (
	header: string | null,
): SupportedLocale | undefined => {
	const tags = (header ?? "")
		.split(",")
		.map((part) => {
			const [tag = "", quality] = part.trim().split(";q=");
			return {
				language: tag.split("-")[0]?.toLowerCase() ?? "",
				q: Number(quality ?? 1),
			};
		})
		.toSorted((a, b) => b.q - a.q);
	return tags.map(({ language }) => language).find(isValidLocale);
};

/** The locale of the cookie, or `undefined` when there is none we support. */
export const localeFromCookie = (
	headers: Headers,
): SupportedLocale | undefined => {
	const locale = LOCALE_COOKIE.exec(headers.get("cookie") ?? "")?.groups
		?.locale;
	return locale !== undefined && isValidLocale(locale) ? locale : undefined;
};

/** The user's own locale, then the LOCALE cookie, then Accept-Language, then the default. */
export const resolveLocale = (
	headers: Headers,
	userLocale: string | undefined,
): SupportedLocale => {
	if (userLocale !== undefined && isValidLocale(userLocale)) {
		return userLocale;
	}
	return (
		localeFromCookie(headers) ??
		fromAcceptLanguage(headers.get("accept-language")) ??
		DEFAULT_LOCALE
	);
};
