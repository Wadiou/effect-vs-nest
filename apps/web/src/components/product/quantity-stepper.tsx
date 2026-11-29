import { Button } from "@repo/ui/components/button";
import { Minus, Plus } from "lucide-react";
import { useTranslations } from "use-intl";

export function QuantityStepper({
	value,
	max,
	onChange,
}: {
	value: number;
	max: number;
	onChange: (next: number) => void;
}) {
	const t = useTranslations("product");

	return (
		<fieldset aria-label={t("quantity")} className="flex items-center border">
			<Button
				variant="ghost"
				size="icon"
				aria-label={t("fewer")}
				disabled={value <= 1}
				onClick={() => {
					onChange(value - 1);
				}}
			>
				<Minus />
			</Button>
			<output className="min-w-8 text-center font-mono">{value}</output>
			<Button
				variant="ghost"
				size="icon"
				aria-label={t("more")}
				disabled={value >= max}
				onClick={() => {
					onChange(value + 1);
				}}
			>
				<Plus />
			</Button>
		</fieldset>
	);
}
