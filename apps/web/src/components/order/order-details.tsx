import { ORPCError } from "@orpc/client";
import type { Order } from "@repo/contract";
import { Button } from "@repo/ui/components/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouteContext } from "@tanstack/react-router";
import { useTranslations } from "use-intl";

import { ErrorAlert } from "@/components/layout/error-alert";
import { useMoney } from "@/hooks/use-money";
import { useOrderLabels } from "@/hooks/use-order-labels";
import { LocalizedLink } from "@/i18n/navigation";
import { apis } from "@/lib/api";

import { OrderStatusLabel } from "./order-status";

function OrderLines({ order }: { order: Order }) {
	const t = useTranslations("orders");
	const money = useMoney();

	return (
		<div className="border">
			<ul>
				{order.items.map((item) => (
					<li
						key={item.productId}
						className="flex items-center gap-4 border-b p-3"
					>
						<div className="flex-1">
							<LocalizedLink
								to="/products/$id"
								params={{ id: item.productId }}
								className="font-medium"
							>
								{item.productName}
							</LocalizedLink>
							<div className="text-muted-foreground font-mono">
								<bdi>
									{item.quantity} × {money(item.unitPriceCents)}
								</bdi>
							</div>
						</div>
						<span className="font-mono">
							{money(item.unitPriceCents * item.quantity)}
						</span>
					</li>
				))}
			</ul>
			<div className="flex justify-between p-3 font-semibold">
				<span>{t("total")}</span>
				<span className="font-mono">{money(order.totalCents)}</span>
			</div>
		</div>
	);
}

function CancelOrder({ id }: { id: string }) {
	const t = useTranslations();
	const { backend } = useRouteContext({ from: "__root__" });
	const queryClient = useQueryClient();

	const cancel = useMutation(
		apis[backend].orders.cancel.mutationOptions({
			// the order and the stock changed, whether it worked or not
			onSettled: async () => queryClient.invalidateQueries(),
		}),
	);

	const refusal =
		cancel.error instanceof ORPCError
			? cancel.error.message
			: t("shop.unreachable");

	return (
		<>
			{cancel.isError ? <ErrorAlert message={refusal} /> : null}
			<Button
				variant="outline"
				className="text-destructive hover:text-destructive self-end"
				disabled={cancel.isPending}
				onClick={() => {
					cancel.mutate({ id });
				}}
			>
				{t("orders.cancel")}
			</Button>
		</>
	);
}

export function OrderDetails({ order }: { order: Order }) {
	const t = useTranslations("orders");
	const labels = useOrderLabels();

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="text-2xl font-semibold">
						{t("order")}{" "}
						<bdi className="font-mono">{labels.number(order.id)}</bdi>
					</h1>
					<div className="text-muted-foreground mt-1">
						{labels.date(order.createdAt)}
					</div>
				</div>
				<OrderStatusLabel status={order.status} />
			</div>
			<OrderLines order={order} />
			{order.status === "placed" ? <CancelOrder id={order.id} /> : null}
		</>
	);
}
