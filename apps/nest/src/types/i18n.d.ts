import type { BackendMessages } from "@repo/i18n/backend";

export type ErrorsMessages = BackendMessages["errors"];
export type SuccessMessages = BackendMessages["success"];

export type ErrorTranslationKey = keyof ErrorsMessages;
export type SuccessTranslationKey = keyof SuccessMessages;

declare module "nestjs-i18n" {
	interface I18nTranslations {
		errors: ErrorsMessages;
		success: SuccessMessages;
	}
}
