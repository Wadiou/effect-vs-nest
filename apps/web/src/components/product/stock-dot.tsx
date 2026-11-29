// below this, the shop says how few are left
export const LOW_STOCK = 5;

export function StockDot({ stock }: { stock: number }) {
	if (stock === 0) {
		return <span className="bg-destructive size-2" />;
	}
	return (
		<span
			className={stock < LOW_STOCK ? "bg-warning size-2" : "bg-success size-2"}
		/>
	);
}
