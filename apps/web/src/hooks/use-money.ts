import { useFormatter } from "use-intl";

// prices are kept in cents
export function useMoney() {
	const format = useFormatter();
	return (cents: number) =>
		format.number(cents / 100, { style: "currency", currency: "USD" });
}
