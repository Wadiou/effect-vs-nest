import { LOCALE_LABELS, SUPPORTED_LOCALES } from "@repo/shared/i18n";
import { Button } from "@repo/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { useTranslations } from "use-intl";

import { useLocaleContext } from "@/i18n/provider";

export function LanguageMenu() {
	const t = useTranslations("header");
	const { locale, setLocale } = useLocaleContext();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				aria-label={t("language")}
				render={<Button variant="outline" size="sm" />}
			>
				{locale.toUpperCase()}
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-40">
				<DropdownMenuRadioGroup value={locale}>
					{SUPPORTED_LOCALES.map((language) => (
						<DropdownMenuRadioItem
							key={language}
							value={language}
							closeOnClick
							onClick={() => void setLocale(language)}
						>
							{LOCALE_LABELS[language]}
						</DropdownMenuRadioItem>
					))}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
