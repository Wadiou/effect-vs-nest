import { Config } from "effect";

export const emailConfig = Config.all({
	host: Config.String("SMTP_HOST"),
	port: Config.Port("SMTP_PORT"),
	// the part after the @ of the sender address
	domain: Config.String("EMAIL_DOMAIN"),
});
