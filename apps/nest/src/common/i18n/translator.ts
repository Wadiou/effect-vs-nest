import { locales } from "@repo/i18n/backend";
import { DEFAULT_LOCALE } from "@repo/shared/i18n";
import { I18nContext } from "nestjs-i18n";

import type {
	ErrorTranslationKey,
	SuccessTranslationKey,
} from "@/types/i18n.js";

// outside a request there is no context, so the default language answers
export function translateError(key: ErrorTranslationKey): string {
	const i18n = I18nContext.current();
	return i18n ? i18n.t(`errors.${key}`) : locales[DEFAULT_LOCALE].errors[key];
}

export function translateSuccess(key: SuccessTranslationKey): string {
	const i18n = I18nContext.current();
	return i18n ? i18n.t(`success.${key}`) : locales[DEFAULT_LOCALE].success[key];
}
