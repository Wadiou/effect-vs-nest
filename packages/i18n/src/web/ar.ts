import type { DeepStringify } from "../types.js";
import type { WebMessages } from "./en.js";

const ar: DeepStringify<WebMessages> = {
	app: {
		name: "Effect vs Nest",
		tagline: "متجر واحد وخادمان",
	},
	header: {
		pages: "الصفحات",
		shop: "المتجر",
		backend: "الخادم",
		language: "اللغة",
	},
	shop: {
		title: "المتجر نفسه، على NestJS وعلى Effect",
		intro:
			"تصفّح واطلب وألغِ كالمعتاد. بدّل الخادم من أعلى الصفحة في أي وقت: تبقى البيانات، ويتغير فقط الخادم الذي يجيبك.",
		products:
			"{count, plural, zero {لا منتجات} one {منتج واحد} two {منتجان} few {# منتجات} many {# منتجًا} other {# منتج}}",
		loading: "جارٍ التحميل",
		unreachable: "لم يستجب الخادم.",
	},
	errors: {
		notFound: "الصفحة غير موجودة",
		unexpected: "حدث خطأ ما.",
		backToShop: "العودة إلى المتجر",
	},
};

export default ar;
