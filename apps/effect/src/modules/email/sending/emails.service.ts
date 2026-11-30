import { EMAIL_JOB_NAME, type EmailJob } from "@repo/shared/email";
import { Context, Effect, Layer } from "effect";

import { EMAIL_QUEUE, emailJobOptions } from "@/modules/email/email.queue.js";
import { openQueue } from "@/platform/queue/queue.js";

// what the rest of the app uses to send an email
export class EmailsService extends Context.Service<EmailsService>()(
	"app/EmailsService",
	{
		make: Effect.gen(function* make() {
			const queue = yield* openQueue(EMAIL_QUEUE, {
				defaultJobOptions: emailJobOptions,
			});

			return {
				// puts an email in the queue; the request does not wait for it to be sent
				send: Effect.fn("EmailsService.send")(function* send(email: EmailJob) {
					yield* Effect.promise(async () => queue.add(EMAIL_JOB_NAME, email));
				}),
			};
		}),
	},
) {
	static readonly layer = Layer.effect(EmailsService, EmailsService.make);
}
