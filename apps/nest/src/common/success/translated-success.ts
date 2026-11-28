import { translateSuccess } from "@/common/i18n/translator.js";
import type { SuccessTranslationKey } from "@/types/i18n.js";

// the message of the success key in the language of the request
export function translatedSuccess<T>(
	data: T,
	key: SuccessTranslationKey = "SUCCESS",
) {
	return { data, message: translateSuccess(key) };
}
