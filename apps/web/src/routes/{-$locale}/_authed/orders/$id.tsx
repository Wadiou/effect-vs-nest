import { ORPCError } from "@orpc/client";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslations } from "use-intl";

import { NotFoundMessage } from "@/components/layout/messages";
import { OrderDetails } from "@/components/order/order-details";
import { LocalizedLink } from "@/i18n/navigation";
import { apis } from "@/lib/api";

export const Route = createFileRoute("/{-$locale}/_authed/orders/$id")({
	component: OrderPage,
});

function OrderPage() {
	const t = useTranslations();
	const { backend } = Route.useRouteContext();
	const { id } = Route.useParams();
	const order = useQuery(
		apis[backend].orders.get.queryOptions({ input: { id } }),
	);

	if (order.isPending) {
		return <p className="text-muted-foreground p-6">{t("shop.loading")}</p>;
	}
	if (order.isError) {
		// no such order of this account, or an id that is not one
		const { error } = order;
		const missing =
			error instanceof ORPCError &&
			(error.code === "NOT_FOUND" || error.code === "INPUT_VALIDATION_FAILED");
		return missing ? (
			<NotFoundMessage />
		) : (
			<p className="text-muted-foreground p-6">{t("shop.unreachable")}</p>
		);
	}
	return (
		<main className="mx-auto flex max-w-3xl flex-col gap-4 p-6">
			<LocalizedLink to="/orders" className="text-muted-foreground self-start">
				{t("orders.back")}
			</LocalizedLink>
			{/* a new order id starts without the last one's cancel message */}
			<OrderDetails key={id} order={order.data.data} />
		</main>
	);
}
