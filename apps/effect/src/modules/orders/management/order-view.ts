import type { Order } from "@repo/contract";
import type { order, orderItem } from "@repo/db";

export type OrderRow = typeof order.$inferSelect & {
	items: (typeof orderItem.$inferSelect & { product: { name: string } })[];
};

// one lock order for every buyer, so two orders cannot deadlock
export const byProductId = <T extends { productId: string }>(lines: T[]) =>
	lines.toSorted((a, b) => a.productId.localeCompare(b.productId));

// the row as the API answers it
export const toOrder = (row: OrderRow): Order => ({
	id: row.id,
	status: row.status,
	totalCents: row.totalCents,
	createdAt: row.createdAt,
	items: byProductId(row.items).map((item) => ({
		productId: item.productId,
		productName: item.product.name,
		quantity: item.quantity,
		unitPriceCents: item.unitPriceCents,
	})),
});
