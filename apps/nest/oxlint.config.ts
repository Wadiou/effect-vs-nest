import { defineConfig } from "oxlint";
import nestjs from "ultracite/oxlint/nestjs";

import root from "../../oxlint.config.ts";

// oxlint reads only the nearest config, so this repeats what `extends` does not carry over
export default defineConfig({
	env: root.env,
	extends: [root, nestjs],
	ignorePatterns: root.ignorePatterns,
	overrides: root.overrides,
	rules: {
		...root.rules,
		// off: services use constructor injection, and some methods do not read `this`
		"class-methods-use-this": "off",
		// off: modules are empty classes with a decorator
		"typescript/no-extraneous-class": "off",
		// off: constructor parameter properties are how Nest injects
		"typescript/parameter-properties": "off",
	},
});
