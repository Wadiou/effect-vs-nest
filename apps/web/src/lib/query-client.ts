import { QueryClient } from "@tanstack/react-query";
import { createIsomorphicFn } from "@tanstack/react-start";

let browserQueryClient: QueryClient | undefined;

const create = () =>
	new QueryClient({
		// a failed call shows at once, instead of being tried again
		defaultOptions: { queries: { staleTime: 60_000, retry: false } },
	});

// the server makes one per request, and the browser keeps one
export const getQueryClient = createIsomorphicFn()
	.server(create)
	.client(() => {
		browserQueryClient ??= create();
		return browserQueryClient;
	});
