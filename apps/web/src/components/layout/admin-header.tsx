import { buttonVariants } from "@repo/ui/components/button";
import { useTranslations } from "use-intl";

import { LanguageMenu } from "@/components/locale/language-menu";
import { LocalizedLink } from "@/i18n/navigation";

import { BackendSwitch } from "./backend-switch";
import { NAV_LINK } from "./nav-link";

export function AdminHeader() {
	const t = useTranslations();

	return (
		<header className="flex min-h-14 flex-wrap items-stretch justify-between gap-x-4 border-b px-4">
			<div className="self-center leading-tight">
				<div className="font-semibold">{t("app.name")}</div>
				<div className="text-muted-foreground text-xs">{t("header.admin")}</div>
			</div>
			<nav aria-label={t("header.adminPages")} className="flex items-stretch">
				<LocalizedLink to="/admin" {...NAV_LINK}>
					{t("admin.products")}
				</LocalizedLink>
			</nav>
			<div className="flex flex-wrap items-center gap-2 py-1.5">
				<BackendSwitch />
				<LanguageMenu />
				<LocalizedLink
					to="/"
					className={buttonVariants({ variant: "outline", size: "sm" })}
				>
					{t("errors.backToShop")}
				</LocalizedLink>
			</div>
		</header>
	);
}
