import { defineConfig } from "oxlint";

import root from "../../oxlint.config.ts";

// oxlint reads only the nearest config, so this repeats what `extends` does not carry over
export default defineConfig({
	env: root.env,
	extends: [root],
	ignorePatterns: root.ignorePatterns,
	overrides: root.overrides,
	rules: root.rules,
});
