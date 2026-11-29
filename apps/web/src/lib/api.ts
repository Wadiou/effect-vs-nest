import { createORPCClient } from "@orpc/client";
import type { RouterContractClient } from "@orpc/contract";
import { SmartCoercionLinkPlugin } from "@orpc/json-schema";
import { OpenAPILink } from "@orpc/openapi/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { ZodToJsonSchemaConverter } from "@orpc/zod";
import { contract } from "@repo/contract";

import { env } from "@/env";

import type { Backend } from "./backend";

const ORIGINS: Record<Backend, string> = {
	nest: env.VITE_NEST_URL,
	effect: env.VITE_EFFECT_URL,
};

// one client per backend. Their query keys differ, so one never shows the other's data
function createApi(backend: Backend) {
	const link = new OpenAPILink(contract, {
		origin: ORIGINS[backend],
		url: "/",
		plugins: [
			// turns the text of the response back into the types of the contract
			new SmartCoercionLinkPlugin(contract, {
				converters: [new ZodToJsonSchemaConverter()],
			}),
		],
		// the session and language cookies go with the call
		fetch: async (url, init) =>
			globalThis.fetch(url, { ...init, credentials: "include" }),
	});
	const client: RouterContractClient<typeof contract> = createORPCClient(link);
	return createTanstackQueryUtils(client, { prefix: backend });
}

export const apis = {
	nest: createApi("nest"),
	effect: createApi("effect"),
} satisfies Record<Backend, unknown>;
