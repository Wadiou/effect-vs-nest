import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		projects: ["vitest.config.integration.ts", "vitest.config.e2e.ts"],
	},
});
