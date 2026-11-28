import type { ORPCError } from "@orpc/server";
import type { locales } from "@repo/i18n/backend";

export type ErrorTranslationKey = keyof (typeof locales)["en"]["errors"];

type ORPCErrorCode = ConstructorParameters<typeof ORPCError>[0];

/** What an expected failure carries: its status and its translation key. */
export interface ClientError<
	Key extends ErrorTranslationKey = ErrorTranslationKey,
> {
	readonly httpCode: ORPCErrorCode;
	readonly code: Key;
}

export const isClientError = (error: unknown): error is ClientError =>
	typeof error === "object" &&
	error !== null &&
	"httpCode" in error &&
	"code" in error;
