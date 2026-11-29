import type { Product } from "@repo/contract";
import { Button } from "@repo/ui/components/button";
import { useTranslations } from "use-intl";

import { ProductPicture } from "@/components/product/product-picture";
import { QuantityStepper } from "@/components/product/quantity-stepper";
import { useMoney } from "@/hooks/use-money";
import { LocalizedLink } from "@/i18n/navigation";
import { MAX_QUANTITY, useCart } from "@/lib/cart";

export function CartLine({
	product,
	quantity,
}: {
	product: Product;
	quantity: number;
}) {
	const t = useTranslations("cart");
	const money = useMoney();
	const setQuantity = useCart((cart) => cart.setQuantity);
	const remove = useCart((cart) => cart.remove);

	return (
		<li className="flex flex-wrap items-center gap-4 border-b p-3 last:border-b-0">
			<div className="h-15 w-20 border">
				<ProductPicture imageKey={product.imageKey} />
			</div>
			<div className="flex-[1_1_10rem]">
				<LocalizedLink
					to="/products/$id"
					params={{ id: product.id }}
					className="font-medium"
				>
					{product.name}
				</LocalizedLink>
				<div className="text-muted-foreground font-mono">
					{money(product.priceCents)}
				</div>
			</div>
			<QuantityStepper
				value={quantity}
				max={Math.min(product.stock, MAX_QUANTITY)}
				onChange={(next) => {
					setQuantity(product.id, next);
				}}
			/>
			<span className="min-w-20 text-end font-mono">
				{money(product.priceCents * quantity)}
			</span>
			<Button
				variant="outline"
				size="sm"
				onClick={() => {
					remove(product.id);
				}}
			>
				{t("remove")}
			</Button>
		</li>
	);
}
