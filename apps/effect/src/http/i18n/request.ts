// what translation needs from an oRPC context: the headers, and the user's locale when signed in
export const localeRequest = (
	context: object,
): { headers: Headers; userLocale: string | undefined } => ({
	headers:
		"headers" in context && context.headers instanceof Headers
			? context.headers
			: new Headers(),
	userLocale:
		"user" in context &&
		typeof context.user === "object" &&
		context.user !== null &&
		"locale" in context.user &&
		typeof context.user.locale === "string"
			? context.user.locale
			: undefined,
});
