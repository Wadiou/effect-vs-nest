import { locales } from "@repo/i18n/backend";
import { SUPPORTED_LOCALES } from "@repo/shared/i18n";
import { I18nLoader, type I18nTranslation } from "nestjs-i18n";

/** Hands the messages of the i18n package to nestjs-i18n. */
export class I18nTsLoader extends I18nLoader {
	async languages(): Promise<string[]> {
		return [...SUPPORTED_LOCALES];
	}

	async load(): Promise<I18nTranslation> {
		const translations: I18nTranslation = {};
		for (const locale of SUPPORTED_LOCALES) {
			translations[locale] = locales[locale];
		}
		return translations;
	}
}
