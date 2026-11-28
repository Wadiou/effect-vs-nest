export const errors = {
	UNAUTHORIZED: "You must be logged in to perform this action.",
	FORBIDDEN: "You do not have permission to perform this action.",
	PRODUCT_NOT_FOUND: "Product not found.",
	OUT_OF_STOCK: "Not enough stock.",
	ORDER_NOT_FOUND: "Order not found.",
	ORDER_NOT_CANCELLABLE: "This order can't be cancelled.",
} as const;

export type ErrorsMessages = typeof errors;
