import { InjectQueue } from "@nestjs/bullmq";
import { Injectable, Logger } from "@nestjs/common";
import { EMAIL_JOB_NAME, type EmailJob } from "@repo/shared/email";
import type { Queue } from "bullmq";

import { EMAIL_QUEUE } from "@/di/injection-tokens.js";

@Injectable()
export class EmailsService {
	private readonly logger = new Logger(EmailsService.name);

	constructor(@InjectQueue(EMAIL_QUEUE) private readonly queue: Queue) {}

	/**
	 * Puts an email in the queue; the request does not wait for it to be sent. A failure is only
	 * logged, so signing up and ordering still work while Redis is away.
	 */
	async send(email: EmailJob) {
		try {
			await this.queue.add(EMAIL_JOB_NAME, email);
		} catch (error) {
			this.logger.error(
				{ err: error },
				`The ${email.type} email was not queued`,
			);
		}
	}
}
