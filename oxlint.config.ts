import { defineConfig, type DummyRuleMap, type OxlintOverride } from "oxlint";
import core from "ultracite/oxlint/core";
import vitest from "ultracite/oxlint/vitest";

/** Rules that stay on, tuned to how the code is written. */
const tunedRules: DummyRuleMap = {
	// `== null` checks null and undefined together
	eqeqeq: ["error", "always", { null: "ignore" }],
	// destructure objects in declarations only
	"prefer-destructuring": [
		"error",
		{
			AssignmentExpression: { array: false, object: false },
			VariableDeclarator: { array: false, object: true },
		},
	],
	"unicorn/filename-case": ["error", { case: "kebabCase" }],
	"promise/always-return": ["error", { ignoreLastCallback: true }],
	// `return await` matters inside a `try`, so the `catch` sees the error
	"typescript/return-await": ["error", "in-try-catch"],
	"typescript/switch-exhaustiveness-check": [
		"error",
		{ considerDefaultExhaustiveForUnions: true },
	],
	"typescript/no-confusing-void-expression": [
		"error",
		{ ignoreArrowShorthand: true },
	],
	// `||` is how an empty string or `0` gets a fallback
	"typescript/prefer-nullish-coalescing": [
		"error",
		{
			ignorePrimitives: {
				bigint: true,
				boolean: true,
				number: true,
				string: true,
			},
		},
	],
};

/** Off because they go against the style of this codebase. */
const styleRules: DummyRuleMap = {
	// functions are declared, not assigned to a const
	"func-style": "off",
	// a file leads with its main export, and functions are hoisted
	"no-use-before-define": "off",
	// `void` marks a promise that is left unawaited on purpose
	"no-void": "off",
	// `import { type X }` inline is the style used
	"import/consistent-type-specifier-style": "off",
};

/** Off because another rule asks for the opposite. */
const conflictingRules: DummyRuleMap = {
	// `promise-function-async` adds `async` to functions with nothing to await
	"require-await": "off",
};

/** The one public entry point of a package re-exports its modules. */
const entryPointOverride: OxlintOverride = {
	files: ["**/src/index.ts", "**/src/**/index.ts"],
	rules: { "oxc/no-barrel-file": "off" },
};

export default defineConfig({
	env: core.env,
	options: { typeAware: true },
	extends: [core, vitest],
	ignorePatterns: [
		...(core.ignorePatterns ?? []),
		"tmp/**",
		"packages/ui/src/components/**",
	],
	overrides: [entryPointOverride],
	rules: { ...tunedRules, ...styleRules, ...conflictingRules },
});
