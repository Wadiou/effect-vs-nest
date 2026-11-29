import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

import { ErrorMessage, NotFoundMessage } from "@/components/layout/messages";
import { getQueryClient } from "@/lib/query-client";

import { routeTree } from "./routeTree.gen";

export function getRouter() {
	const queryClient = getQueryClient();
	const router = createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreload: "intent",
		defaultNotFoundComponent: NotFoundMessage,
		defaultErrorComponent: ErrorMessage,
	});
	// also provides the query client to the components
	setupRouterSsrQueryIntegration({ router, queryClient });
	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
