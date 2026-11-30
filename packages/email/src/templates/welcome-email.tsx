import type { EmailPropsMap } from "@repo/shared/email";
import type { SupportedLocale } from "@repo/shared/i18n";

import { webUrl } from "../format.js";
import { translate } from "../i18n.js";
import { Layout } from "./layout.js";

export function WelcomeEmail({
	props,
	locale,
	webOrigin,
}: {
	props: EmailPropsMap["welcome"];
	locale: SupportedLocale;
	webOrigin: string;
}) {
	const t = translate(locale);

	return (
		<Layout
			locale={locale}
			preview={t("welcome.preview")}
			heading={t("welcome.heading", { name: props.name })}
			body={t("welcome.body")}
			button={{
				label: t("welcome.button"),
				href: webUrl(webOrigin, locale, "/"),
			}}
		/>
	);
}
