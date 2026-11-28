import { Config } from "effect";

// the name PgClient reads, so the Db layer takes this object as it is
export const databaseConfig = {
	url: Config.Redacted("DATABASE_URL"),
};
