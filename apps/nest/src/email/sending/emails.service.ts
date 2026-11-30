import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { EMAIL_JOB_NAME, type EmailJob } from "@repo/shared/email";
import type { Queue } from "bullmq";

import { EMAIL_QUEUE } from "@/di/injection-tokens.js";

@Injectable()
export class EmailsService {
	constructor(@InjectQueue(EMAIL_QUEUE) private readonly queue: Queue) {}

	/** Puts an email in the queue; the request does not wait for it to be sent. */
	async send(email: EmailJob) {
		await this.queue.add(EMAIL_JOB_NAME, email);
	}
}
