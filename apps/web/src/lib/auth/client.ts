import { USER_ADDITIONAL_FIELDS } from "@repo/shared/auth";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { env } from "@/env";
import type { Backend } from "@/lib/backend";

const createClient = (baseURL: string) =>
	createAuthClient({
		baseURL,
		plugins: [inferAdditionalFields({ user: USER_ADDITIONAL_FIELDS })],
	});

// one per backend, like the API. Both share the database, so the session works on either
export const authClients = {
	nest: createClient(env.VITE_NEST_URL),
	effect: createClient(env.VITE_EFFECT_URL),
} satisfies Record<Backend, unknown>;

export type AuthSession = typeof authClients.nest.$Infer.Session;
