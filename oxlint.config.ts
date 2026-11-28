import { defineConfig } from "oxlint";
import core from "ultracite/oxlint/core";

export default defineConfig({
	env: core.env,
	options: { typeAware: true },
	extends: [core],
	ignorePatterns: [...(core.ignorePatterns ?? []), "tmp/**"],
	rules: {
		// off: each package has one public entry point that re-exports its modules
		"oxc/no-barrel-file": "off",
	},
});
