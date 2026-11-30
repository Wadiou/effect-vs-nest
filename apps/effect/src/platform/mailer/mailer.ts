import { EMAIL_SENDER, EMAIL_SENDER_NAME } from "@repo/shared/email";
import { Context, Effect, Layer } from "effect";
import { createTransport } from "nodemailer";

import { AppConfig } from "@/platform/config/app-config.js";

import { MailError } from "./mailer.errors.js";

// hands one email to the SMTP server, which is Mailpit on a developer machine
export class Mailer extends Context.Service<
	Mailer,
	{
		readonly send: (email: {
			readonly to: string;
			readonly subject: string;
			readonly html: string;
		}) => Effect.Effect<void, MailError>;
	}
>()("app/Mailer") {
	static readonly layer = Layer.effect(
		Mailer,
		Effect.gen(function* smtp() {
			const { email: config } = yield* AppConfig;
			// opened with the app, closed when it stops
			const transport = yield* Effect.acquireRelease(
				Effect.sync(() =>
					createTransport({
						host: config.host,
						port: config.port,
						secure: false,
						ignoreTLS: true,
					}),
				),
				(opened) =>
					Effect.sync(() => {
						opened.close();
					}),
			);

			return Mailer.of({
				send: (email) =>
					Effect.tryPromise({
						try: async () =>
							transport.sendMail({
								from: `${EMAIL_SENDER_NAME} <${EMAIL_SENDER}@${config.domain}>`,
								...email,
							}),
						catch: (cause) => new MailError({ cause }),
					}).pipe(Effect.asVoid),
			});
		}),
	);
}
