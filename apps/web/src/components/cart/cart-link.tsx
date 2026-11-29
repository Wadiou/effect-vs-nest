import { buttonVariants } from "@repo/ui/components/button";
import { ShoppingBag } from "lucide-react";
import { useTranslations } from "use-intl";

import { LocalizedLink } from "@/i18n/navigation";
import { countItems, useCart } from "@/lib/cart";

export function CartLink() {
	const t = useTranslations("header");
	const count = useCart(countItems);

	return (
		<LocalizedLink
			to="/cart"
			className={buttonVariants({ variant: "outline", size: "sm" })}
		>
			<ShoppingBag />
			{t("cart")}
			{count > 0 ? <span className="font-mono">{count}</span> : null}
		</LocalizedLink>
	);
}
