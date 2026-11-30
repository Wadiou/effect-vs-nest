import { EMAIL_QUEUE_CONCURRENCY } from "@repo/shared/email";

import { worker } from "@/platform/queue/worker.js";

import { EMAIL_QUEUE } from "./email.queue.js";
import { sendEmail } from "./sending/send-email.job.js";

// building this layer starts the worker of the email queue
export const EmailWorker = worker({
	name: EMAIL_QUEUE,
	concurrency: EMAIL_QUEUE_CONCURRENCY,
	handler: sendEmail,
});
