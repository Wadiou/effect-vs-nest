// errors shared by more than one procedure
export const unauthorized = {
	UNAUTHORIZED: { message: "Sign in to continue" },
};

export const forbidden = {
	...unauthorized,
	FORBIDDEN: { message: "Admins only" },
};

// HTTP status of our own error codes, so both backends answer alike
export const customErrorStatus = {
	OUT_OF_STOCK: 409,
	NOT_CANCELLABLE: 409,
	RATE_LIMITED: 429,
};
