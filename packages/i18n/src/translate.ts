import { DEFAULT_LOCALE, type SupportedLocale } from "@repo/shared/i18n";
import { createInstance, type TFunction } from "i18next";

/**
 * Builds `translate(locale)` over one set of messages per locale. The result is a function fixed to
 * that locale: `t("errors.FORBIDDEN")`. A key a locale lacks falls back to English.
 */
export function createTranslate(
	messages: Record<SupportedLocale, object>,
): (locale?: SupportedLocale) => TFunction {
	const i18n = createInstance();

	void i18n.init({
		fallbackLng: DEFAULT_LOCALE,
		resources: {
			en: { translation: messages.en },
			fr: { translation: messages.fr },
			ar: { translation: messages.ar },
		},
		interpolation: { escapeValue: false },
	});

	return (locale = DEFAULT_LOCALE) => i18n.getFixedT(locale);
}
