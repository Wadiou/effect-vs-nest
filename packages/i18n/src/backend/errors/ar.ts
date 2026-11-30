import type { DeepStringify } from "../../types.js";
import type { ErrorsMessages } from "./en.js";

export const errors: DeepStringify<ErrorsMessages> = {
	UNAUTHORIZED: "يجب تسجيل الدخول للقيام بهذا الإجراء.",
	FORBIDDEN: "ليس لديك الصلاحية للقيام بهذا الإجراء.",
	TOO_MANY_REQUESTS: "طلبات كثيرة جداً. حاول مرة أخرى بعد قليل.",
	PRODUCT_NOT_FOUND: "المنتج غير موجود.",
	OUT_OF_STOCK: "الكمية المتوفرة غير كافية.",
	ORDER_NOT_FOUND: "الطلب غير موجود.",
	ORDER_NOT_CANCELLABLE: "لا يمكن إلغاء هذا الطلب.",
	UPLOAD_NOT_FOUND: "لم يتم العثور على عملية الرفع.",
	UPLOAD_FORBIDDEN: "لا يمكنك إكمال عملية الرفع هذه.",
	UPLOAD_EXPIRED: "انتهت صلاحية عملية الرفع.",
	UPLOAD_VALIDATION_FAILED: "الملف ليس صورة صالحة.",
	UPLOAD_INITIATE_FAILED: "تعذر بدء الرفع.",
	UPLOAD_COMPLETE_FAILED: "تعذر إكمال الرفع.",
};
