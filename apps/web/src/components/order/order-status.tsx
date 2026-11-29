import type { OrderStatus } from "@repo/contract";
import { useTranslations } from "use-intl";

const DOT: Record<OrderStatus, string> = {
	placed: "bg-success size-2",
	cancelled: "bg-muted-foreground size-2",
};

export function OrderStatusLabel({ status }: { status: OrderStatus }) {
	const t = useTranslations("orders.status");

	return (
		<span className="flex items-center gap-2">
			<span className={DOT[status]} />
			{t(status)}
		</span>
	);
}
