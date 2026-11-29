import { ORPCError } from "@orpc/client";
import { useQueries } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { useTranslations } from "use-intl";

import { CartContents, EmptyCart } from "@/components/cart/cart-contents";
import { apis } from "@/lib/api";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/{-$locale}/cart")({
	// the cart is saved in the browser, so only the browser draws this page
	ssr: false,
	component: CartPage,
});

function CartPage() {
	const t = useTranslations("cart");

	return (
		<main className="mx-auto flex max-w-7xl flex-col gap-4 p-6">
			<h1 className="text-2xl font-semibold">{t("title")}</h1>
			<CartBody />
		</main>
	);
}

function CartBody() {
	const t = useTranslations("shop");
	const { backend } = Route.useRouteContext();
	const quantities = useCart((cart) => cart.quantities);
	const remove = useCart((cart) => cart.remove);
	const entries = Object.entries(quantities);

	// the cart keeps only ids, so names, prices and stock are always the current ones
	const results = useQueries({
		queries: entries.map(([id]) =>
			apis[backend].products.get.queryOptions({ input: { id } }),
		),
	});

	// a product that is gone leaves the cart, as after a new seed
	const gone = entries
		.filter((_, index) => {
			const error = results[index]?.error;
			return error instanceof ORPCError && error.code === "NOT_FOUND";
		})
		.map(([id]) => id)
		.join(",");
	useEffect(() => {
		for (const id of gone.split(",").filter(Boolean)) {
			remove(id);
		}
	}, [gone, remove]);

	if (entries.length === 0) {
		return <EmptyCart />;
	}
	// a gone product counts as loading until the effect above removes it
	if (gone !== "" || results.some((result) => result.isPending)) {
		return <p className="text-muted-foreground">{t("loading")}</p>;
	}
	if (results.some((result) => result.isError)) {
		return <p className="text-muted-foreground">{t("unreachable")}</p>;
	}

	const lines = entries.flatMap(([, quantity], index) => {
		const product = results[index]?.data?.data;
		return product ? [{ product, quantity }] : [];
	});
	return <CartContents lines={lines} />;
}
