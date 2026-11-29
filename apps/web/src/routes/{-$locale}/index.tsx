import { Input } from "@repo/ui/components/input";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback } from "react";
import { useTranslations } from "use-intl";
import { z } from "zod";

import { Pagination } from "@/components/layout/pagination";
import { ProductCard } from "@/components/product/product-card";
import { useSearchDraft } from "@/hooks/use-search-draft";
import { apis } from "@/lib/api";

export const Route = createFileRoute("/{-$locale}/")({
	// kept in the URL, so a search can be shared and the back button works
	validateSearch: z.object({
		search: z.coerce.string().optional().catch(undefined),
		page: z.number().int().min(1).optional().catch(undefined),
	}),
	component: ShopPage,
});

function ShopPage() {
	const t = useTranslations("shop");
	const { backend } = Route.useRouteContext();
	const { search = "", page = 1 } = Route.useSearch();
	const navigate = Route.useNavigate();

	// asked from the browser, as the choice of backend and its cookies live there
	const products = useQuery(
		apis[backend].products.list.queryOptions({
			input: { search, page },
			// the grid stays while the next one loads
			placeholderData: keepPreviousData,
		}),
	);
	const found = products.data?.data;

	const searchFor = useCallback(
		(next: string) => {
			// back to the first page, and no history entry per letter
			void navigate({
				search: { search: next === "" ? undefined : next },
				replace: true,
			});
		},
		[navigate],
	);
	const [draft, setDraft] = useSearchDraft(search, searchFor);

	return (
		<main className="mx-auto flex max-w-7xl flex-col gap-6 p-6">
			<section className="flex flex-col gap-2 border p-8">
				<h1 className="text-4xl leading-tight font-semibold tracking-tight">
					{t("title")}
				</h1>
				<p className="text-muted-foreground max-w-2xl leading-relaxed">
					{t("intro")}
				</p>
			</section>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<Input
					type="search"
					className="max-w-90 flex-1"
					aria-label={t("search")}
					placeholder={t("search")}
					maxLength={100}
					value={draft}
					onChange={(event) => {
						setDraft(event.target.value);
					}}
				/>
				<output className="text-muted-foreground">
					{products.isPending ? t("loading") : null}
					{products.isError ? t("unreachable") : null}
					{found ? t("products", { count: found.total }) : null}
				</output>
			</div>
			{found?.total === 0 ? (
				<p className="border px-6 py-16 text-center">{t("noResults")}</p>
			) : null}
			{found && found.total > 0 ? (
				<>
					<div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-4">
						{found.items.map((product) => (
							<ProductCard key={product.id} product={product} />
						))}
					</div>
					<Pagination
						page={page}
						pages={Math.max(1, Math.ceil(found.total / found.pageSize))}
						onChange={(next) => {
							void navigate({
								search: (previous) => ({ ...previous, page: next }),
							});
						}}
					/>
				</>
			) : null}
		</main>
	);
}
