export const errors = {
	UNAUTHORIZED: "You must be logged in to perform this action.",
	FORBIDDEN: "You do not have permission to perform this action.",
	TOO_MANY_REQUESTS: "Too many requests. Try again in a moment.",
	PRODUCT_NOT_FOUND: "Product not found.",
	OUT_OF_STOCK: "Not enough stock.",
	ORDER_NOT_FOUND: "Order not found.",
	ORDER_NOT_CANCELLABLE: "This order can't be cancelled.",
	UPLOAD_NOT_FOUND: "That upload was not found.",
	UPLOAD_FORBIDDEN: "You can't complete this upload.",
	UPLOAD_EXPIRED: "This upload has expired.",
	UPLOAD_VALIDATION_FAILED: "The file is not a valid picture.",
	UPLOAD_INITIATE_FAILED: "Could not start the upload.",
	UPLOAD_COMPLETE_FAILED: "Could not complete the upload.",
} as const;

export type ErrorsMessages = typeof errors;
