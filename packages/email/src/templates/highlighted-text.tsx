import type { SupportedLocale } from "@repo/shared/i18n";

import { translate } from "../i18n.js";

// a translated sentence where every value put into it stands out
export function HighlightedText({
	id,
	values,
	locale,
}: {
	id: string;
	/** What fills its `{{...}}` places, like `{ number }` */
	values: Record<string, string>;
	locale: SupportedLocale;
}) {
	// translated with a mark in each place, so the places can be found again
	const marks = Object.fromEntries(
		Object.keys(values).map((key) => [key, `%%${key}%%`]),
	);
	// splitting on the marks gives: text, key, text, key, text
	const parts = translate(locale)(id, marks).split(/%%(?<key>\w+)%%/u);

	return parts.map((part, index) =>
		index % 2 === 0 ? (
			part
		) : (
			<strong key={part} style={{ color: "#18181B" }}>
				{values[part]}
			</strong>
		),
	);
}
