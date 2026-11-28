import { defineConfig } from "oxlint";
import nestjs from "ultracite/oxlint/nestjs";
import vitest from "ultracite/oxlint/vitest";

import root from "../../oxlint.config.ts";

// oxlint reads only the nearest config, so this repeats what `extends` does not carry over
export default defineConfig({
	env: root.env,
	extends: [root, nestjs, vitest],
	ignorePatterns: root.ignorePatterns,
	rules: {
		...root.rules,
		// off: Nest handlers are `async` even when they do not await
		"require-await": "off",
		// off: an exception filter's `catch` is read as a promise call
		"promise/no-promise-in-callback": "off",
		"promise/valid-params": "off",
		// off: services use constructor injection, and some methods do not read `this`
		"class-methods-use-this": "off",
		// off: modules are empty classes with a decorator
		"typescript/no-extraneous-class": "off",
		// off: constructor parameter properties are how Nest injects
		"typescript/parameter-properties": "off",
		// off: loops that lock rows await one at a time on purpose
		"no-await-in-loop": "off",
		// off: it also flags `onError`, which is not a callback-style API
		"promise/prefer-await-to-callbacks": "off",
	},
});
