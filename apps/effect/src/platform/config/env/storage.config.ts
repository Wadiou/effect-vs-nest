import { Config, Schema } from "effect";

// a value that parses as a URL, kept as written
const Url = Schema.String.check(
	Schema.makeFilter((value: string) => URL.canParse(value) || "must be a URL"),
);

export const storageConfig = Config.all({
	endpoint: Config.schema(Url, "S3_ENDPOINT"),
	accessKeyId: Config.Redacted("S3_ACCESS_KEY_ID"),
	secretAccessKey: Config.Redacted("S3_SECRET_ACCESS_KEY"),
	bucket: Config.NonEmptyString("S3_BUCKET"),
});
