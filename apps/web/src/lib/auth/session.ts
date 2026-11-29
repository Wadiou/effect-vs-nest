import { queryOptions } from "@tanstack/react-query";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

import type { Backend } from "@/lib/backend";

import { authClients } from "./client";

const getSession = createIsomorphicFn()
	// the server passes on the visitor's cookie
	.server(async (backend: Backend) => {
		const { data } = await authClients[backend].getSession({
			fetchOptions: { headers: { cookie: getRequestHeader("cookie") ?? "" } },
		});
		return data;
	})
	.client(async (backend: Backend) => {
		const { data } = await authClients[backend].getSession();
		return data;
	});

export const sessionQueryOptions = (backend: Backend) =>
	queryOptions({
		queryKey: ["session", backend],
		// a backend that is down means signed out, so the page still opens
		queryFn: async () => {
			try {
				return await getSession(backend);
			} catch {
				return null;
			}
		},
	});
