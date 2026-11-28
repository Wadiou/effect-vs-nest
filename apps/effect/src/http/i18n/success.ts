import type { locales } from "@repo/i18n/backend";
import { Effect } from "effect";

import { localeRequest } from "./request.js";
import { Translator } from "./translator.js";

export type SuccessTranslationKey = keyof (typeof locales)["en"]["success"];

// the wrapped response the contract declares: the data and its translated message
export const translatedSuccess = <T>(
	context: object,
	data: T,
	key: SuccessTranslationKey = "SUCCESS",
) =>
	Effect.gen(function* success() {
		const translator = yield* Translator;
		return {
			data,
			message: translator.forRequest(localeRequest(context))(`success.${key}`),
		};
	});
