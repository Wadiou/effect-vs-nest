import type { Product } from "@repo/contract";
import { Button } from "@repo/ui/components/button";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslations } from "use-intl";
import { z } from "zod";

import { ProductForm } from "@/components/admin/product-form";
import { ProductTable } from "@/components/admin/product-table";
import { Pagination } from "@/components/layout/pagination";
import { localizedRedirect } from "@/i18n/navigation";
import { apis } from "@/lib/api";

export const Route = createFileRoute("/{-$locale}/_authed/admin")({
	validateSearch: z.object({
		page: z.number().int().min(1).optional().catch(undefined),
	}),
	// the backends refuse too; this only keeps others off the page
	beforeLoad: ({ context }) => {
		if (context.session?.user.role !== "admin") {
			// oxlint-disable-next-line typescript/only-throw-error -- how the router redirects
			throw localizedRedirect({ to: "/" });
		}
	},
	component: AdminPage,
});

// what the form works on; `form` changes only when another one is picked, to start it afresh
interface Editing {
	form: number;
	product: Product | null;
	productId: string | null;
}

function AdminPage() {
	const t = useTranslations();
	const { backend } = Route.useRouteContext();
	const { page = 1 } = Route.useSearch();
	const navigate = Route.useNavigate();
	const [editing, setEditing] = useState<Editing>({
		form: 0,
		product: null,
		productId: null,
	});

	const open = (product: Product | null) => {
		setEditing(({ form }) => ({
			form: form + 1,
			product,
			productId: product?.id ?? null,
		}));
	};

	const products = useQuery(
		apis[backend].products.list.queryOptions({
			input: { page },
			placeholderData: keepPreviousData,
		}),
	);
	const found = products.data?.data;

	return (
		<main className="flex flex-col gap-4 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h1 className="text-2xl font-semibold">{t("admin.products")}</h1>
				<Button
					onClick={() => {
						open(null);
					}}
				>
					{t("admin.addProduct")}
				</Button>
			</div>
			<div className="flex flex-wrap items-start gap-4">
				<div className="flex min-w-0 flex-[999_1_35rem] flex-col gap-4">
					{products.isPending ? (
						<p className="text-muted-foreground">{t("shop.loading")}</p>
					) : null}
					{products.isError ? (
						<p className="text-muted-foreground">{t("shop.unreachable")}</p>
					) : null}
					{found ? (
						<>
							<ProductTable
								products={found.items}
								editing={editing.productId}
								onEdit={open}
							/>
							<Pagination
								page={page}
								pages={Math.max(1, Math.ceil(found.total / found.pageSize))}
								onChange={(next) => {
									void navigate({ search: { page: next } });
								}}
							/>
						</>
					) : null}
				</div>
				<ProductForm
					key={editing.form}
					product={editing.product}
					productId={editing.productId}
					onSaved={(id) => {
						setEditing((current) => ({ ...current, productId: id }));
					}}
				/>
			</div>
		</main>
	);
}
