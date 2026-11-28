import { existsSync } from "node:fs";

import { defineConfig } from "drizzle-kit";

const envFile = new URL("../../.env", import.meta.url);
if (existsSync(envFile)) {
	process.loadEnvFile(envFile);
}

const url = process.env.DATABASE_URL;
if (url === undefined || url === "") {
	throw new Error("DATABASE_URL is not set");
}

export default defineConfig({
	dialect: "postgresql",
	schema: "./src/schema/index.ts",
	out: "./migrations",
	dbCredentials: { url },
});
