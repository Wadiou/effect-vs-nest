export const en = {
	app: {
		name: "Effect vs Nest",
		tagline: "One shop, two backends",
	},
	header: {
		pages: "Pages",
		shop: "Shop",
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
	},
	errors: {
		notFound: "Page not found",
		unexpected: "Something went wrong.",
		backToShop: "Back to the shop",
	},
};

export type WebMessages = typeof en;

export default en;
