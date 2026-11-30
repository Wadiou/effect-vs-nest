const en = {
	welcome: {
		subject: "Welcome to Effect vs Nest",
		preview: "Your account is ready.",
		heading: "Welcome, {{name}}",
		body: "Your account is ready. Browse the shop and place your first order.",
		button: "Browse products",
	},
	orderConfirmation: {
		subject: "Your order {{number}}",
		preview: "We received your order.",
		heading: "Thank you, {{name}}",
		body: "We received your order {{number}}. There is no payment step.",
		total: "Total",
		button: "View your order",
	},
};

export type BaseEmailMessages = typeof en;

export default en;
