import { loadAppConfig } from "@/config/load-config.js";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);

/** The seed empties the database, so it only runs when asked, outside production, on this machine. */
export class SeedGuard {
	assertAllowed() {
		if (process.env.SEED_ENABLED !== "true") {
			throw new Error("Set SEED_ENABLED=true in .env to seed.");
		}
		const config = loadAppConfig();
		if (config.app.nodeEnv === "production") {
			throw new Error("The seed never runs in production.");
		}
		const url = new URL(config.database.url);
		if (!LOCAL_HOSTS.has(url.hostname)) {
			throw new Error("The seed only runs on a database on this machine.");
		}
		// without the user and password
		console.info(`[seed] seeding ${url.host}${url.pathname}`);
	}
}
