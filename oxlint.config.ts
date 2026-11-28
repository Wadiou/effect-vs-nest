import { defineConfig } from "oxlint";
import core from "ultracite/oxlint/core";

export default defineConfig({
	env: core.env,
	options: { typeAware: true },
	extends: [core],
	ignorePatterns: [...(core.ignorePatterns ?? []), "tmp/**"],
	rules: {
		// off: functions are hoisted, and a file leads with its main export
		"no-use-before-define": "off",
		// off: short comments after a line of code are used
		"no-inline-comments": "off",
		// off: `!value` is the plain way to check for a missing value
		"typescript/strict-boolean-expressions": "off",
		// off: functions are declared, not assigned to a const
		"func-style": "off",
		// off: `import { type X }` inline is the style used
		"import/consistent-type-specifier-style": "off",
		// off: each package has one public entry point that re-exports its modules
		"oxc/no-barrel-file": "off",
	},
});
