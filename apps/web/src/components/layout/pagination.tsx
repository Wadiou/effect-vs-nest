import { Button } from "@repo/ui/components/button";
import { useTranslations } from "use-intl";

export function Pagination({
	page,
	pages,
	onChange,
}: {
	page: number;
	pages: number;
	onChange: (next: number) => void;
}) {
	const t = useTranslations("shop");

	return (
		<div className="flex items-center justify-end gap-2">
			<span className="text-muted-foreground">
				{t("pageOf", { page, pages })}
			</span>
			<Button
				variant="outline"
				size="sm"
				disabled={page <= 1}
				onClick={() => {
					onChange(page - 1);
				}}
			>
				{t("previous")}
			</Button>
			<Button
				variant="outline"
				size="sm"
				disabled={page >= pages}
				onClick={() => {
					onChange(page + 1);
				}}
			>
				{t("next")}
			</Button>
		</div>
	);
}
