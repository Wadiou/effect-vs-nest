import { defineConfig } from "oxlint";
import react from "ultracite/oxlint/react";
import tanstack from "ultracite/oxlint/tanstack";

import root from "../../oxlint.config.ts";

// oxlint reads only the nearest config, so this repeats what `extends` does not carry over
export default defineConfig({
	env: root.env,
	extends: [root, react, tanstack],
	ignorePatterns: [...root.ignorePatterns, "src/routeTree.gen.ts"],
	overrides: root.overrides,
	rules: root.rules,
});
