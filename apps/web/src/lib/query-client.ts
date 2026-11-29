import { QueryClient } from "@tanstack/react-query";
import { createIsomorphicFn } from "@tanstack/react-start";

let browserQueryClient: QueryClient | undefined;

const create = () =>
	new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });

// the server makes one per request, and the browser keeps one
export const getQueryClient = createIsomorphicFn()
	.server(create)
	.client(() => {
		browserQueryClient ??= create();
		return browserQueryClient;
	});
