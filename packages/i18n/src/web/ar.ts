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
		cart: "السلة",
		backend: "الخادم",
		language: "اللغة",
		myOrders: "طلباتي",
		signIn: "تسجيل الدخول",
		signOut: "تسجيل الخروج",
	},
	shop: {
		title: "المتجر نفسه، على NestJS وعلى Effect",
		intro:
			"تصفّح واطلب وألغِ كالمعتاد. بدّل الخادم من أعلى الصفحة في أي وقت: تبقى البيانات، ويتغير فقط الخادم الذي يجيبك.",
		products:
			"{count, plural, zero {لا منتجات} one {منتج واحد} two {منتجان} few {# منتجات} many {# منتجًا} other {# منتج}}",
		loading: "جارٍ التحميل",
		unreachable: "لم يستجب الخادم.",
		search: "ابحث عن المنتجات",
		inStock: "متوفر",
		onlyLeft: "لم يبقَ سوى {count}",
		outOfStock: "نفدت الكمية",
		addToCart: "أضف إلى السلة",
		added: "تمت الإضافة",
		noResults: "لا يوجد منتج مطابق.",
		pageOf: "الصفحة {page} من {pages}",
		previous: "السابق",
		next: "التالي",
	},
	product: {
		stockCount: "{count} في المخزون",
		quantity: "الكمية",
		fewer: "أقل",
		more: "أكثر",
	},
	cart: {
		title: "السلة",
		empty: "سلتك فارغة",
		browse: "تصفّح المنتجات",
		remove: "إزالة",
		total: "المجموع",
		noPayment: "لا توجد خطوة دفع.",
		placeOrder: "تأكيد الطلب",
		signInFirst: "سيُطلب منك تسجيل الدخول أولاً.",
	},
	auth: {
		signIn: "تسجيل الدخول",
		signUp: "إنشاء حساب",
		name: "الاسم",
		email: "البريد الإلكتروني",
		password: "كلمة المرور",
		createAccount: "إنشاء حساب",
		haveAccount: "لدي حساب بالفعل",
		errors: {
			name: "أدخل اسمك",
			email: "أدخل بريداً إلكترونياً صحيحاً",
			password: "أدخل كلمة المرور",
			passwordShort: "استخدم 8 أحرف على الأقل",
		},
	},
	orders: {
		title: "طلباتي",
		order: "الطلب",
		placed: "تاريخ الطلب",
		items: "المنتجات",
		statusTitle: "الحالة",
		total: "المجموع",
		line: "{quantity} × {name}",
		status: {
			placed: "تم الطلب",
			cancelled: "ملغى",
		},
		empty: "ليس لديك أي طلب بعد.",
		back: "العودة إلى طلباتي",
		cancel: "إلغاء الطلب",
	},
	errors: {
		notFound: "الصفحة غير موجودة",
		unexpected: "حدث خطأ ما.",
		backToShop: "العودة إلى المتجر",
	},
};

export default ar;
