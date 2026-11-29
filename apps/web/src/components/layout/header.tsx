import { buttonVariants } from "@repo/ui/components/button";
import { useRouteContext } from "@tanstack/react-router";
import { useTranslations } from "use-intl";

import { AccountMenu } from "@/components/auth/account-menu";
import { CartLink } from "@/components/cart/cart-link";
import { LanguageMenu } from "@/components/locale/language-menu";
import { LocalizedLink } from "@/i18n/navigation";

import { BackendSwitch } from "./backend-switch";

const NAV_LINK = {
	className: "flex items-center border-b-2 px-4",
	activeProps: { className: "border-primary font-medium text-foreground" },
	// not in `className`, where it would win over the active colors
	inactiveProps: { className: "border-transparent text-muted-foreground" },
};

export function Header() {
	const t = useTranslations();
	const { session } = useRouteContext({ from: "__root__" });

	return (
		<header className="flex min-h-14 flex-wrap items-stretch justify-between gap-x-4 border-b px-4">
			<LocalizedLink to="/" className="self-center leading-tight">
				<div className="font-semibold">{t("app.name")}</div>
				<div className="text-muted-foreground text-xs">{t("app.tagline")}</div>
			</LocalizedLink>
			<nav aria-label={t("header.pages")} className="flex items-stretch gap-2">
				<LocalizedLink to="/" {...NAV_LINK} activeOptions={{ exact: true }}>
					{t("header.shop")}
				</LocalizedLink>
				{session ? (
					<LocalizedLink to="/orders" {...NAV_LINK}>
						{t("header.myOrders")}
					</LocalizedLink>
				) : null}
			</nav>
			<div className="flex flex-wrap items-center gap-2 py-1.5">
				<BackendSwitch />
				<LanguageMenu />
				<CartLink />
				{session ? (
					<AccountMenu name={session.user.name} />
				) : (
					<LocalizedLink to="/login" className={buttonVariants({ size: "sm" })}>
						{t("header.signIn")}
					</LocalizedLink>
				)}
			</div>
		</header>
	);
}
