import { locales } from "@repo/i18n/backend";
import { createTranslate } from "@repo/i18n/translate";
import { Context, Layer } from "effect";
import type { TFunction } from "i18next";

import { resolveLocale } from "./locale.js";

const translate = createTranslate(locales);

// the messages of the API in the language of a request
export class Translator extends Context.Service<
	Translator,
	{
		readonly forRequest: (request: {
			headers: Headers;
			userLocale: string | undefined;
		}) => TFunction;
	}
>()("app/Translator") {
	static readonly layer = Layer.succeed(
		Translator,
		Translator.of({
			forRequest: ({ headers, userLocale }) =>
				translate(resolveLocale(headers, userLocale)),
		}),
	);
}
