import type { SupportedLocale } from "@repo/shared/i18n";

import type { DeepStringify } from "../../types.js";
import ar from "./ar.js";
import en, { type BaseEmailMessages } from "./en.js";
import fr from "./fr.js";

export const locales = {
	en,
	fr,
	ar,
} as const satisfies Record<SupportedLocale, DeepStringify<BaseEmailMessages>>;
