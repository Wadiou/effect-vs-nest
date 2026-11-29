import { useTranslations } from "use-intl";

import { LocalizedLink } from "@/i18n/navigation";

function Message({ text }: { text: string }) {
	const t = useTranslations("errors");
	return (
		<main className="flex flex-col items-center gap-3 px-6 py-16">
			<p className="font-semibold">{text}</p>
			<LocalizedLink to="/" className="underline underline-offset-2">
				{t("backToShop")}
			</LocalizedLink>
		</main>
	);
}

export function NotFoundMessage() {
	const t = useTranslations("errors");
	return <Message text={t("notFound")} />;
}

export function ErrorMessage() {
	const t = useTranslations("errors");
	return <Message text={t("unexpected")} />;
}
