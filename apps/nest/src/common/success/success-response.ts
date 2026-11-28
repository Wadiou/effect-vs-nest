export const SUCCESS_MESSAGES = {
	SUCCESS: "Operation completed successfully",
	PRODUCT_CREATED: "Product created",
	PRODUCT_UPDATED: "Product updated",
	ORDER_PLACED: "Order placed",
	ORDER_CANCELLED: "Order cancelled",
} as const;

export function successResponse<T>(
	data: T,
	key: keyof typeof SUCCESS_MESSAGES = "SUCCESS",
) {
	return { data, message: SUCCESS_MESSAGES[key] };
}
