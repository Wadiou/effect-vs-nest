import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
	...ultracite,
	ignorePatterns: [
		...(ultracite.ignorePatterns ?? []),
		"tmp/**",
		"packages/db/migrations/**",
		// the shadcn components stay as the CLI writes them
		"packages/ui/src/components/**",
	],
	trailingComma: "all",
	useTabs: true,
});
