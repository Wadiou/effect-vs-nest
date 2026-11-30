import { Config } from "effect";

export const redisConfig = {
	url: Config.Redacted("REDIS_URL"),
};
