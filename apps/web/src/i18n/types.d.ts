import type { WebMessages } from "@repo/i18n/web/en";
import type { SupportedLocale } from "@repo/shared/i18n";

declare module "use-intl" {
	interface AppConfig {
		Messages: WebMessages;
		Locale: SupportedLocale;
	}
}
