export default {
	extends: ["@commitlint/config-conventional"],
	rules: {
		"scope-empty": [2, "never"],
		"scope-enum": [
			2,
			"always",
			[
				"web",
				"ui",
				"nest",
				"effect",
				"contract",
				"db",
				"email",
				"fixtures",
				"i18n",
				"shared",
				"monorepo",
				"deps",
				"ci",
			],
		],
	},
};
