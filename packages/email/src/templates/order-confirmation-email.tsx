import type { EmailPropsMap } from "@repo/shared/email";
import { LOCALE_TEXT_DIRECTION, type SupportedLocale } from "@repo/shared/i18n";
import { Column, Row, Section, Text } from "react-email";

import { formatMoney, orderNumber, webUrl } from "../format.js";
import { translate } from "../i18n.js";
import { HighlightedText } from "./highlighted-text.js";
import { Layout } from "./layout.js";

// one line: the label at the reading start, the amount at the end
function Line({
	label,
	amount,
	locale,
}: {
	label: string;
	amount: string;
	locale: SupportedLocale;
}) {
	const direction = LOCALE_TEXT_DIRECTION[locale];
	const rtl = direction === "rtl";
	const labelText = (
		<Text
			dir={direction}
			style={{ margin: "8px 0", textAlign: rtl ? "right" : "left" }}
		>
			{label}
		</Text>
	);
	const amountText = (
		<Text
			dir={direction}
			style={{ margin: "8px 0", textAlign: rtl ? "left" : "right" }}
		>
			{amount}
		</Text>
	);

	// the row stays left to right and the cells swap, as mail clients handle RTL tables badly
	return (
		<Row dir="ltr" style={{ borderTop: "1px solid #E4E4E7" }}>
			<Column style={{ width: "50%" }}>{rtl ? amountText : labelText}</Column>
			<Column style={{ width: "50%" }}>{rtl ? labelText : amountText}</Column>
		</Row>
	);
}

export function OrderConfirmationEmail({
	props,
	locale,
	webOrigin,
}: {
	props: EmailPropsMap["orderConfirmation"];
	locale: SupportedLocale;
	webOrigin: string;
}) {
	const t = translate(locale);
	const number = orderNumber(props.orderId);

	return (
		<Layout
			locale={locale}
			preview={t("orderConfirmation.preview")}
			heading={t("orderConfirmation.heading", { name: props.name })}
			body={
				<HighlightedText
					id="orderConfirmation.body"
					values={{ number }}
					locale={locale}
				/>
			}
			button={{
				label: t("orderConfirmation.button"),
				href: webUrl(webOrigin, locale, `/orders/${props.orderId}`),
			}}
		>
			<Section>
				{props.items.map((item) => (
					<Line
						key={item.productName}
						label={`${item.quantity} × ${item.productName}`}
						amount={formatMoney(item.unitPriceCents * item.quantity, locale)}
						locale={locale}
					/>
				))}
				<Line
					label={t("orderConfirmation.total")}
					amount={formatMoney(props.totalCents, locale)}
					locale={locale}
				/>
			</Section>
		</Layout>
	);
}
