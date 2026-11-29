import { useFormatter } from "use-intl";

// how an order is named and dated
export function useOrderLabels() {
	const format = useFormatter();
	return {
		// the start of the id is enough to tell orders apart
		number: (id: string) => `#${id.slice(0, 8)}`,
		// orders are only drawn in the browser, so its own time zone is used
		date: (date: Date) =>
			format.dateTime(date, {
				dateStyle: "medium",
				timeStyle: "short",
				timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
			}),
	};
}
