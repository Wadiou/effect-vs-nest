import { DEFAULT_LOCALE, type SupportedLocale } from "@repo/shared/i18n";

// prices are kept in cents
export const formatMoney = (cents: number, locale: SupportedLocale) =>
	new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(
		cents / 100,
	);

// the start of the id is enough to tell orders apart
export const orderNumber = (orderId: string) => `#${orderId.slice(0, 8)}`;

// a page of the web app, under the language's prefix (none for the default one)
export const webUrl = (
	webOrigin: string,
	locale: SupportedLocale,
	path: string,
) => `${webOrigin}${locale === DEFAULT_LOCALE ? "" : `/${locale}`}${path}`;
