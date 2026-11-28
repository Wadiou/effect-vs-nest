import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
	...ultracite,
	ignorePatterns: [
		...(ultracite.ignorePatterns ?? []),
		"tmp/**",
		"packages/db/migrations/**",
	],
	trailingComma: "all",
	useTabs: true,
});
