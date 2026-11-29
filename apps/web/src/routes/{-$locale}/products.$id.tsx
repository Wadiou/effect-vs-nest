import { ORPCError } from "@orpc/client";
import type { Product } from "@repo/contract";
import { Button } from "@repo/ui/components/button";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslations } from "use-intl";

import { NotFoundMessage } from "@/components/layout/messages";
import { ProductPicture } from "@/components/product/product-picture";
import { QuantityStepper } from "@/components/product/quantity-stepper";
import { StockDot } from "@/components/product/stock-dot";
import { useMoney } from "@/hooks/use-money";
import { LocalizedLink, useLocalizedNavigate } from "@/i18n/navigation";
import { apis } from "@/lib/api";
import { MAX_QUANTITY, useCart } from "@/lib/cart";

export const Route = createFileRoute("/{-$locale}/products/$id")({
	component: ProductPage,
});

function ProductPage() {
	const t = useTranslations();
	const { backend } = Route.useRouteContext();
	const { id } = Route.useParams();
	const product = useQuery(
		apis[backend].products.get.queryOptions({ input: { id } }),
	);

	if (product.isPending) {
		return <p className="text-muted-foreground p-6">{t("shop.loading")}</p>;
	}
	if (product.isError) {
		// no such product, or an id that is not one
		const { error } = product;
		const missing =
			error instanceof ORPCError &&
			(error.code === "NOT_FOUND" || error.code === "INPUT_VALIDATION_FAILED");
		return missing ? (
			<NotFoundMessage />
		) : (
			<p className="text-muted-foreground p-6">{t("shop.unreachable")}</p>
		);
	}
	return <ProductDetails key={id} product={product.data.data} />;
}

function ProductDetails({ product }: { product: Product }) {
	const t = useTranslations();
	const money = useMoney();
	const navigate = useLocalizedNavigate();
	const inCart = useCart((cart) => cart.quantities[product.id] ?? 0);
	const setQuantity = useCart((cart) => cart.setQuantity);
	const [wanted, setWanted] = useState(1);
	const max = Math.min(product.stock, MAX_QUANTITY);

	return (
		<main className="mx-auto flex max-w-7xl flex-col gap-4 p-6">
			<LocalizedLink to="/" className="text-muted-foreground self-start">
				{t("errors.backToShop")}
			</LocalizedLink>
			<div className="flex flex-wrap items-start gap-6">
				<div className="h-110 min-w-0 flex-[999_1_30rem] border">
					<ProductPicture imageKey={product.imageKey} />
				</div>
				<div className="flex flex-[1_1_20rem] flex-col gap-4 border p-6">
					<h1 className="text-2xl font-semibold tracking-tight">
						{product.name}
					</h1>
					<div className="font-mono text-2xl">{money(product.priceCents)}</div>
					<p className="text-muted-foreground leading-relaxed">
						{product.description}
					</p>
					<div className="flex items-center gap-2">
						<StockDot stock={product.stock} />
						{product.stock === 0
							? t("shop.outOfStock")
							: t("product.stockCount", { count: product.stock })}
					</div>
					<div className="flex gap-2">
						<QuantityStepper value={wanted} max={max} onChange={setWanted} />
						<Button
							className="h-auto flex-1"
							disabled={product.stock === 0}
							onClick={() => {
								setQuantity(product.id, Math.min(inCart + wanted, max));
								navigate({ to: "/cart" });
							}}
						>
							{t("shop.addToCart")}
						</Button>
					</div>
				</div>
			</div>
		</main>
	);
}
