export const en = {
	app: {
		name: "Effect vs Nest",
		tagline: "One shop, two backends",
	},
	header: {
		pages: "Pages",
		shop: "Shop",
		cart: "Cart",
		backend: "Backend",
		language: "Language",
	},
	shop: {
		title: "The same shop, on NestJS and on Effect",
		intro:
			"Browse, order and cancel as usual. Switch the backend in the header at any time: the data stays, only the server answering you changes.",
		products: "{count, plural, one {# product} other {# products}}",
		loading: "Loading",
		unreachable: "The backend did not answer.",
		search: "Search products",
		inStock: "In stock",
		onlyLeft: "Only {count} left",
		outOfStock: "Out of stock",
		addToCart: "Add to cart",
		added: "Added",
		noResults: "No product matches.",
		pageOf: "Page {page} of {pages}",
		previous: "Previous",
		next: "Next",
	},
	product: {
		stockCount: "{count} in stock",
		quantity: "Quantity",
		fewer: "Fewer",
		more: "More",
	},
	cart: {
		title: "Cart",
		empty: "Your cart is empty",
		browse: "Browse products",
		remove: "Remove",
		total: "Total",
		noPayment: "There is no payment step.",
	},
	errors: {
		notFound: "Page not found",
		unexpected: "Something went wrong.",
		backToShop: "Back to the shop",
	},
};

export type WebMessages = typeof en;

export default en;
