import type { Product } from "@repo/contract";
import { buttonVariants } from "@repo/ui/components/button";
import { useTranslations } from "use-intl";

import { useMoney } from "@/hooks/use-money";
import { LocalizedLink } from "@/i18n/navigation";

import { CartLine } from "./cart-line";
import { PlaceOrder } from "./place-order";

export function EmptyCart() {
	const t = useTranslations("cart");

	return (
		<div className="flex flex-col items-center gap-3 border px-6 py-16">
			<span className="font-semibold">{t("empty")}</span>
			<LocalizedLink to="/" className={buttonVariants()}>
				{t("browse")}
			</LocalizedLink>
		</div>
	);
}

export function CartContents({
	lines,
}: {
	lines: { product: Product; quantity: number }[];
}) {
	const t = useTranslations("cart");
	const money = useMoney();
	const total = lines.reduce(
		(sum, { product, quantity }) => sum + product.priceCents * quantity,
		0,
	);

	return (
		<div className="flex flex-wrap items-start gap-4">
			<ul className="min-w-0 flex-[999_1_32rem] border">
				{lines.map(({ product, quantity }) => (
					<CartLine key={product.id} product={product} quantity={quantity} />
				))}
			</ul>
			<div className="flex flex-[1_1_20rem] flex-col gap-4 border p-6">
				<div className="flex justify-between font-semibold">
					<span>{t("total")}</span>
					<span className="font-mono">{money(total)}</span>
				</div>
				<PlaceOrder
					items={lines.map(({ product, quantity }) => ({
						productId: product.id,
						quantity,
					}))}
				/>
			</div>
		</div>
	);
}
