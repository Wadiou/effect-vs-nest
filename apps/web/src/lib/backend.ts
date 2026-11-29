import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { z } from "zod";

export const BACKENDS = ["nest", "effect"] as const;

export type Backend = (typeof BACKENDS)[number];

const COOKIE = "BACKEND";

export const BACKEND_LABELS: Record<Backend, string> = {
	nest: "NestJS",
	effect: "Effect",
};

export const parseBackend = z.enum(BACKENDS).catch("nest");

// the choice written in a Cookie header
export const backendFromCookies = (cookies: string) =>
	parseBackend.parse(
		new RegExp(`(?:^|; )${COOKIE}=([^;]*)`, "u").exec(cookies)?.[1],
	);

// a cookie, so the server renders the same choice as the browser
export const getBackend = createIsomorphicFn()
	.server(() => parseBackend.parse(getCookie(COOKIE)))
	.client(() => backendFromCookies(document.cookie));

export function saveBackend(backend: Backend) {
	// oxlint-disable-next-line unicorn/no-document-cookie -- the Cookie Store API is not in every browser yet
	document.cookie = `${COOKIE}=${backend}; path=/; max-age=31536000; samesite=lax`;
}
