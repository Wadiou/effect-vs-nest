import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";

const BODY_LIMIT_BYTES = 100 * 1024;

// answers with the oRPC procedures, or gives undefined when none matches
export type HandleRpc = (request: Request) => Promise<Response | undefined>;

// answers one of Better Auth's own paths
export type HandleAuth = (request: Request) => Promise<Response>;

export function createApp(
	config: { webOrigin: string },
	handleRpc: HandleRpc,
	handleAuth: HandleAuth,
) {
	// not strict: `/health/` is the same route as `/health`
	const app = new Hono({ strict: false });

	app.use(
		"*",
		cors({
			origin: config.webOrigin,
			credentials: true,
			exposeHeaders: ["x-trace-id"],
		}),
	);
	app.use("*", secureHeaders());
	app.use("*", bodyLimit({ maxSize: BODY_LIMIT_BYTES }));

	// outside the procedures: no session
	app.get("/health", (c) => c.json({ status: "ok" }));

	// Better Auth answers its own paths, so Hono hands them over untouched
	app.on(["GET", "POST"], "/api/auth/*", async (c) => handleAuth(c.req.raw));

	// whatever no procedure matches is a 404
	app.use("/*", async (c) => {
		const response = await handleRpc(c.req.raw);
		return response ?? c.notFound();
	});

	return app;
}
