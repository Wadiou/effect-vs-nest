import { Inject, Injectable } from "@nestjs/common";
import type { OnApplicationShutdown } from "@nestjs/common";
import { EMAIL_SENDER, EMAIL_SENDER_NAME } from "@repo/shared/email";
import { createTransport } from "nodemailer";

import type { AppConfig } from "@/config/load-config.js";
import { APP_CONFIG } from "@/di/injection-tokens.js";

/** Hands one email to the SMTP server, which is Mailpit on a developer machine. */
@Injectable()
export class MailerService implements OnApplicationShutdown {
	private readonly transport;

	constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {
		this.transport = createTransport({
			host: config.email.host,
			port: config.email.port,
			secure: false,
			ignoreTLS: true,
		});
	}

	async send(email: { to: string; subject: string; html: string }) {
		await this.transport.sendMail({
			from: `${EMAIL_SENDER_NAME} <${EMAIL_SENDER}@${this.config.email.domain}>`,
			...email,
		});
	}

	onApplicationShutdown() {
		this.transport.close();
	}
}
