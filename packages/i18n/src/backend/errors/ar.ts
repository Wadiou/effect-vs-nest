import type { DeepStringify } from "../../types.js";
import type { ErrorsMessages } from "./en.js";

export const errors: DeepStringify<ErrorsMessages> = {
	UNAUTHORIZED: "يجب تسجيل الدخول للقيام بهذا الإجراء.",
	FORBIDDEN: "ليس لديك الصلاحية للقيام بهذا الإجراء.",
	PRODUCT_NOT_FOUND: "المنتج غير موجود.",
	OUT_OF_STOCK: "الكمية المتوفرة غير كافية.",
	ORDER_NOT_FOUND: "الطلب غير موجود.",
	ORDER_NOT_CANCELLABLE: "لا يمكن إلغاء هذا الطلب.",
};
