import type { Order } from "@repo/contract";
import { buttonVariants } from "@repo/ui/components/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@repo/ui/components/table";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useFormatter, useTranslations } from "use-intl";
import { z } from "zod";

import { Pagination } from "@/components/layout/pagination";
import { OrderStatusLabel } from "@/components/order/order-status";
import { useMoney } from "@/hooks/use-money";
import { useOrderLabels } from "@/hooks/use-order-labels";
import { LocalizedLink } from "@/i18n/navigation";
import { apis } from "@/lib/api";

export const Route = createFileRoute("/{-$locale}/_authed/orders/")({
	validateSearch: z.object({
		page: z.number().int().min(1).optional().catch(undefined),
	}),
	component: OrdersPage,
});

function NoOrders() {
	const t = useTranslations();

	return (
		<div className="flex flex-col items-center gap-3 border px-6 py-16">
			<span className="font-semibold">{t("orders.empty")}</span>
			<LocalizedLink to="/" className={buttonVariants()}>
				{t("cart.browse")}
			</LocalizedLink>
		</div>
	);
}

function OrdersTable({ orders }: { orders: Order[] }) {
	const t = useTranslations("orders");
	const format = useFormatter();
	const money = useMoney();
	const labels = useOrderLabels();

	return (
		<div className="border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t("order")}</TableHead>
						<TableHead>{t("placed")}</TableHead>
						<TableHead>{t("items")}</TableHead>
						<TableHead>{t("statusTitle")}</TableHead>
						<TableHead className="text-end">{t("total")}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{orders.map((order) => (
						<TableRow key={order.id}>
							<TableCell>
								<LocalizedLink
									to="/orders/$id"
									params={{ id: order.id }}
									className="font-mono underline underline-offset-2"
								>
									<bdi>{labels.number(order.id)}</bdi>
								</LocalizedLink>
							</TableCell>
							<TableCell className="text-muted-foreground">
								{labels.date(order.createdAt)}
							</TableCell>
							<TableCell className="text-muted-foreground">
								{format.list(
									order.items.map((item) =>
										t("line", {
											quantity: item.quantity,
											name: item.productName,
										}),
									),
								)}
							</TableCell>
							<TableCell>
								<OrderStatusLabel status={order.status} />
							</TableCell>
							<TableCell className="text-end font-mono">
								{money(order.totalCents)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}

function OrdersPage() {
	const t = useTranslations();
	const { backend } = Route.useRouteContext();
	const { page = 1 } = Route.useSearch();
	const navigate = Route.useNavigate();

	const orders = useQuery(
		apis[backend].orders.list.queryOptions({
			input: { page },
			placeholderData: keepPreviousData,
		}),
	);
	const found = orders.data?.data;

	return (
		<main className="mx-auto flex max-w-7xl flex-col gap-4 p-6">
			<h1 className="text-2xl font-semibold">{t("orders.title")}</h1>
			{orders.isPending ? (
				<p className="text-muted-foreground">{t("shop.loading")}</p>
			) : null}
			{orders.isError ? (
				<p className="text-muted-foreground">{t("shop.unreachable")}</p>
			) : null}
			{found?.total === 0 ? <NoOrders /> : null}
			{found && found.total > 0 ? (
				<>
					<OrdersTable orders={found.items} />
					<Pagination
						page={page}
						pages={Math.max(1, Math.ceil(found.total / found.pageSize))}
						onChange={(next) => {
							void navigate({ search: { page: next } });
						}}
					/>
				</>
			) : null}
		</main>
	);
}
