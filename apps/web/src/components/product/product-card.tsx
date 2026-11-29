import type { Product } from "@repo/contract";
import { Button } from "@repo/ui/components/button";
import { useTranslations } from "use-intl";

import { useMoney } from "@/hooks/use-money";
import { LocalizedLink } from "@/i18n/navigation";
import { useCart } from "@/lib/cart";

import { ProductPicture } from "./product-picture";
import { LOW_STOCK, StockDot } from "./stock-dot";

export function ProductCard({ product }: { product: Product }) {
	const t = useTranslations("shop");
	const money = useMoney();
	const inCart = useCart((cart) => product.id in cart.quantities);
	const setQuantity = useCart((cart) => cart.setQuantity);

	const stockText = () => {
		if (product.stock === 0) {
			return t("outOfStock");
		}
		return product.stock < LOW_STOCK
			? t("onlyLeft", { count: product.stock })
			: t("inStock");
	};

	return (
		<article className="flex flex-col border">
			<LocalizedLink to="/products/$id" params={{ id: product.id }}>
				<div className="h-45 border-b">
					<ProductPicture imageKey={product.imageKey} />
				</div>
				<div className="flex justify-between gap-3 px-3 pt-3 pb-1">
					<span className="font-medium">{product.name}</span>
					<span className="font-mono">{money(product.priceCents)}</span>
				</div>
			</LocalizedLink>
			<div className="flex items-center justify-between gap-3 px-3 pt-1 pb-3">
				<span className="text-muted-foreground flex items-center gap-2 text-xs">
					<StockDot stock={product.stock} />
					{stockText()}
				</span>
				<Button
					variant="outline"
					disabled={product.stock === 0}
					onClick={() => {
						// pressing it again keeps what is already in the cart
						if (!inCart) {
							setQuantity(product.id, 1);
						}
					}}
				>
					{inCart ? t("added") : t("addToCart")}
				</Button>
			</div>
		</article>
	);
}
