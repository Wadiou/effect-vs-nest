import path from "node:path";

import swc from "unplugin-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
	oxc: false,
	plugins: [swc.vite({ module: { type: "es6" } })],
	test: {
		name: "integration",
		include: ["test/**/*.integration-spec.ts"],
		environment: "node",
		globals: true,
		// the specs share one database
		fileParallelism: false,
		isolate: false,
		pool: "forks",
		maxWorkers: 1,
	},
	resolve: {
		alias: {
			"@": path.resolve(import.meta.dirname, "src"),
		},
	},
});
