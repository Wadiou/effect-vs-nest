import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useTranslations } from "use-intl";

import { apis } from "@/lib/api";

export const Route = createFileRoute("/{-$locale}/")({
	component: ShopPage,
});

function ShopPage() {
	const t = useTranslations("shop");
	const { backend } = Route.useRouteContext();
	// asked from the browser, as the choice of backend and its cookies live there
	const products = useQuery(
		apis[backend].products.list.queryOptions({ input: {} }),
	);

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
			<output className="text-muted-foreground">
				{products.isPending ? t("loading") : null}
				{products.isError ? t("unreachable") : null}
				{products.data
					? t("products", { count: products.data.data.total })
					: null}
			</output>
		</main>
	);
}
