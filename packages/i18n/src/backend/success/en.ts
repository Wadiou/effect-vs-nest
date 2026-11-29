export const success = {
	SUCCESS: "Operation completed successfully.",
	PRODUCT_CREATED: "Product created.",
	PRODUCT_UPDATED: "Product updated.",
	ORDER_PLACED: "Order placed.",
	ORDER_CANCELLED: "Order cancelled.",
	UPLOAD_INITIATED: "Upload started.",
	UPLOAD_COMPLETED: "Picture saved.",
} as const;

export type SuccessMessages = typeof success;
