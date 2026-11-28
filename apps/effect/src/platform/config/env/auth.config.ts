import { Config, Schema } from "effect";

export const authConfig = Config.all({
	// wrapped so it never prints
	secret: Config.schema(
		Schema.RedactedFromValue(Schema.String.check(Schema.isMinLength(32))),
		"BETTER_AUTH_SECRET",
	),
});
