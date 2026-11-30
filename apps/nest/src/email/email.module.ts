import { BullModule } from "@nestjs/bullmq";
import { Global, Module } from "@nestjs/common";
import {
	EMAIL_JOB_RETENTION_COMPLETE_SECONDS,
	EMAIL_JOB_RETENTION_FAIL_SECONDS,
	EMAIL_QUEUE_ATTEMPTS,
	EMAIL_QUEUE_BACKOFF_DELAY_MS,
} from "@repo/shared/email";

import { EMAIL_QUEUE } from "@/di/injection-tokens.js";

import { EmailsService } from "./sending/emails.service.js";
import { MailerService } from "./sending/mailer.service.js";
import { SendEmailProcessor } from "./sending/send-email.processor.js";

@Global()
@Module({
	imports: [
		BullModule.registerQueue({
			name: EMAIL_QUEUE,
			defaultJobOptions: {
				attempts: EMAIL_QUEUE_ATTEMPTS,
				backoff: { type: "exponential", delay: EMAIL_QUEUE_BACKOFF_DELAY_MS },
				removeOnComplete: { age: EMAIL_JOB_RETENTION_COMPLETE_SECONDS },
				removeOnFail: { age: EMAIL_JOB_RETENTION_FAIL_SECONDS },
			},
		}),
	],
	providers: [EmailsService, MailerService, SendEmailProcessor],
	exports: [EmailsService],
})
export class EmailModule {}
