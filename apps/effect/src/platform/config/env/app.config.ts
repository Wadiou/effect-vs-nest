import { Config, Schema } from "effect";

// a value that parses as a URL, kept as written
const Url = Schema.String.check(
	Schema.makeFilter((value: string) => URL.canParse(value) || "must be a URL"),
);

export const appConfig = Config.all({
	nodeEnv: Config.Literals(
		["development", "production", "test"],
		"NODE_ENV",
	).pipe(Config.withDefault("development")),
	port: Config.Port("EFFECT_PORT").pipe(Config.withDefault(4002)),
	webOrigin: Config.schema(Url, "WEB_ORIGIN"),
	// previews the production JSON logs without NODE_ENV=production
	forceJsonLogs: Config.Boolean("FORCE_JSON_LOGS").pipe(
		Config.withDefault(false),
	),
});
