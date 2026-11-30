import { renderEmail } from "@repo/email/render";
import type { EmailJob } from "@repo/shared/email";
import type { Job } from "bullmq";
import { Effect } from "effect";

import { AppConfig } from "@/platform/config/app-config.js";
import { Mailer } from "@/platform/mailer/mailer.js";

// the background job: writes the email and sends it. A failure is retried by the queue
export const sendEmail = Effect.fn("SendEmailJob.sendEmail")(
	function* sendEmail(job: Job<EmailJob>) {
		const { app } = yield* AppConfig;
		const mailer = yield* Mailer;

		const { subject, html } = yield* Effect.promise(async () =>
			renderEmail(job.data, app.webOrigin),
		);
		yield* mailer.send({ to: job.data.to, subject, html });

		yield* Effect.logInfo("Email sent").pipe(
			Effect.annotateLogs({ type: job.data.type, jobId: job.id }),
		);
	},
);
