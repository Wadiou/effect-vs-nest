import {
	EMAIL_JOB_RETENTION_COMPLETE_SECONDS,
	EMAIL_JOB_RETENTION_FAIL_SECONDS,
	EMAIL_QUEUE_ATTEMPTS,
	EMAIL_QUEUE_BACKOFF_DELAY_MS,
} from "@repo/shared/email";
import type { JobsOptions } from "bullmq";

// its own name: both backends share one Redis
export const EMAIL_QUEUE = "effect-email";

export const emailJobOptions: JobsOptions = {
	attempts: EMAIL_QUEUE_ATTEMPTS,
	backoff: { type: "exponential", delay: EMAIL_QUEUE_BACKOFF_DELAY_MS },
	removeOnComplete: { age: EMAIL_JOB_RETENTION_COMPLETE_SECONDS },
	removeOnFail: { age: EMAIL_JOB_RETENTION_FAIL_SECONDS },
};
