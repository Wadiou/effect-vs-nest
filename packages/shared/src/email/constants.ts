// a failed email is tried again, waiting longer each time
export const EMAIL_QUEUE_ATTEMPTS = 3;
export const EMAIL_QUEUE_BACKOFF_DELAY_MS = 5000;
export const EMAIL_QUEUE_CONCURRENCY = 5;

// how long finished jobs stay in Redis
export const EMAIL_JOB_RETENTION_COMPLETE_SECONDS = 60 * 60;
export const EMAIL_JOB_RETENTION_FAIL_SECONDS = 24 * 60 * 60;

export const EMAIL_JOB_NAME = "send";

// the part before the @ of the sender address
export const EMAIL_SENDER = "no-reply";
export const EMAIL_SENDER_NAME = "Effect vs Nest";
