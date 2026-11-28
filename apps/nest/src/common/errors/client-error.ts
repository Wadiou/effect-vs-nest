/* oxlint-disable max-classes-per-file, unicorn/custom-error-definition -- a subclass cannot rename it; oRPC types `name` as "ORPCError" */
import { ORPCError } from "@orpc/server";

import { translateError } from "@/common/i18n/translator.js";
import type { ErrorTranslationKey } from "@/types/i18n.js";

type ORPCErrorCode = ConstructorParameters<typeof ORPCError>[0];

/** An expected failure: its status, and its translation key in `data.code`. */
export class ClientError<
	Code extends ErrorTranslationKey = ErrorTranslationKey,
> extends ORPCError<ORPCErrorCode, { code: Code }> {
	constructor(httpCode: ORPCErrorCode, code: Code) {
		super(httpCode, { message: translateError(code), data: { code } });
	}
}
