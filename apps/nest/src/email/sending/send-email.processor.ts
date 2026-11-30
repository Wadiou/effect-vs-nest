import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Inject, Logger } from "@nestjs/common";
import { renderEmail } from "@repo/email/render";
import { EMAIL_QUEUE_CONCURRENCY, type EmailJob } from "@repo/shared/email";
import type { Job } from "bullmq";

import type { AppConfig } from "@/config/load-config.js";
import { APP_CONFIG, EMAIL_QUEUE } from "@/di/injection-tokens.js";

import { MailerService } from "./mailer.service.js";

/** The background job: writes the email and sends it. A failure is retried by the queue. */
@Processor(EMAIL_QUEUE, { concurrency: EMAIL_QUEUE_CONCURRENCY })
export class SendEmailProcessor extends WorkerHost {
	private readonly logger = new Logger(SendEmailProcessor.name);

	constructor(
		private readonly mailer: MailerService,
		@Inject(APP_CONFIG) private readonly config: AppConfig,
	) {
		super();
	}

	async process(job: Job<EmailJob>) {
		const { subject, html } = await renderEmail(
			job.data,
			this.config.app.webOrigin,
		);
		await this.mailer.send({ to: job.data.to, subject, html });
		this.logger.log(`Sent the ${job.data.type} email (job ${job.id})`);
	}
}
