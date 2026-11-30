import type { DeepStringify } from "../../types.js";
import type { BaseEmailMessages } from "./en.js";

const ar: DeepStringify<BaseEmailMessages> = {
	welcome: {
		subject: "مرحباً بك في Effect vs Nest",
		preview: "حسابك جاهز.",
		heading: "مرحباً، {{name}}",
		body: "حسابك جاهز. تصفّح المتجر وقدّم طلبك الأول.",
		button: "تصفّح المنتجات",
	},
	orderConfirmation: {
		subject: "طلبك {{number}}",
		preview: "استلمنا طلبك.",
		heading: "شكراً لك، {{name}}",
		body: "استلمنا طلبك {{number}}. لا توجد خطوة دفع.",
		total: "المجموع",
		button: "عرض طلبك",
	},
};

export default ar;
