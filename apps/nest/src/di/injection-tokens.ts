export const APP_CONFIG = Symbol("APP_CONFIG");
export const PG_POOL = Symbol("PG_POOL");
export const DRIZZLE = Symbol("DRIZZLE");
export const REDIS_CLIENT = Symbol("REDIS_CLIENT");
// each backend has its own queue, as both share one Redis
export const EMAIL_QUEUE = "nest-email";
