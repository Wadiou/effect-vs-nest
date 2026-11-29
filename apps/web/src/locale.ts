import type { SupportedLocale } from "@repo/shared/i18n";
import { createLocaleRuntime } from "@wadiou/tanstack-i18n";
import { createStartLocaleHelpers } from "@wadiou/tanstack-i18n/react-start";

import { config } from "./locale-config";

export const locale = createLocaleRuntime(config);

export const { getLocale } = createStartLocaleHelpers<SupportedLocale>(
	locale,
	config,
);
