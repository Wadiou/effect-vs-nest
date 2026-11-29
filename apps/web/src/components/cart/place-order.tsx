import { ORPCError } from "@orpc/client";
import { Button, buttonVariants } from "@repo/ui/components/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
	useLocation,
	useNavigate,
	useRouteContext,
} from "@tanstack/react-router";
import { useTranslations } from "use-intl";

import { ErrorAlert } from "@/components/layout/error-alert";
import { LocalizedLink } from "@/i18n/navigation";
import { apis } from "@/lib/api";
import { useCart } from "@/lib/cart";

function SignInToOrder() {
	const t = useTranslations("cart");
	const href = useLocation({ select: (location) => location.href });

	return (
		<>
			<LocalizedLink
				to="/login"
				search={{ redirect: href }}
				className={buttonVariants()}
			>
				{t("placeOrder")}
			</LocalizedLink>
			<span className="text-muted-foreground text-xs">
				{t("signInFirst")} {t("noPayment")}
			</span>
		</>
	);
}

function ConfirmOrder({
	items,
}: {
	items: { productId: string; quantity: number }[];
}) {
	const t = useTranslations();
	const { backend } = useRouteContext({ from: "__root__" });
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const clear = useCart((cart) => cart.clear);

	const place = useMutation(
		apis[backend].orders.create.mutationOptions({
			onSuccess: async ({ data }) => {
				// the cart is emptied once it has left the screen
				await navigate({
					to: "/{-$locale}/orders/$id",
					params: (previous) => ({ ...previous, id: data.id }),
				});
				clear();
				// the stock and the order list changed
				await queryClient.invalidateQueries();
			},
			// the stock may have changed, so the cart asks again
			onError: async () => queryClient.invalidateQueries(),
		}),
	);

	const refusal =
		place.error instanceof ORPCError
			? place.error.message
			: t("shop.unreachable");

	return (
		<>
			{place.isError ? <ErrorAlert message={refusal} /> : null}
			<Button
				disabled={place.isPending}
				onClick={() => {
					place.mutate({ items });
				}}
			>
				{t("cart.placeOrder")}
			</Button>
			<span className="text-muted-foreground text-xs">
				{t("cart.noPayment")}
			</span>
		</>
	);
}

export function PlaceOrder({
	items,
}: {
	items: { productId: string; quantity: number }[];
}) {
	const { session } = useRouteContext({ from: "__root__" });
	return session ? <ConfirmOrder items={items} /> : <SignInToOrder />;
}
