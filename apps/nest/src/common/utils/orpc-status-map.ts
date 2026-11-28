import { COMMON_ERROR_STATUS_MAP, type ORPCErrorCode } from "@orpc/server";

export const ORPC_STATUS_MAP: Record<ORPCErrorCode, number> = {
	...COMMON_ERROR_STATUS_MAP,
	INPUT_VALIDATION_FAILED: 422,
	OUTPUT_VALIDATION_FAILED: 500,
};
