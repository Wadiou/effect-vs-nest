import type { DeepStringify } from "../../types.js";
import type { SuccessMessages } from "./en.js";

export const success: DeepStringify<SuccessMessages> = {
	SUCCESS: "تمت العملية بنجاح.",
	PRODUCT_CREATED: "تم إنشاء المنتج.",
	PRODUCT_UPDATED: "تم تحديث المنتج.",
	ORDER_PLACED: "تم تسجيل الطلب.",
	ORDER_CANCELLED: "تم إلغاء الطلب.",
	UPLOAD_INITIATED: "بدأ الرفع.",
	UPLOAD_COMPLETED: "تم حفظ الصورة.",
};
