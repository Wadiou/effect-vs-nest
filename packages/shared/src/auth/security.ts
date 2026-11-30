export const RATE_LIMIT_WINDOW_SECONDS = 60;

// every route, per client address
export const GLOBAL_THROTTLE = {
	ttlMs: RATE_LIMIT_WINDOW_SECONDS * 1000,
	limit: 200,
} as const;

// Better Auth's own routes; it counts only in production
export const AUTH_RATE_LIMIT_MAX = 100;
