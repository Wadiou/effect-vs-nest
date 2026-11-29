import { ToggleGroup, ToggleGroupItem } from "@repo/ui/components/toggle-group";
import { useRouteContext, useRouter } from "@tanstack/react-router";
import { useTranslations } from "use-intl";

import {
	BACKEND_LABELS,
	BACKENDS,
	parseBackend,
	saveBackend,
} from "@/lib/backend";

export function BackendSwitch() {
	const t = useTranslations("header");
	const router = useRouter();
	const { backend } = useRouteContext({ from: "__root__" });

	const choose = async ([picked]: string[]) => {
		// pressing the selected one again would leave none
		if (picked === undefined) {
			return;
		}
		saveBackend(parseBackend.parse(picked));
		await router.invalidate();
	};

	return (
		<ToggleGroup
			aria-label={t("backend")}
			value={[backend]}
			onValueChange={(values) => void choose(values)}
			variant="outline"
			size="sm"
			spacing={0}
		>
			{BACKENDS.map((name) => (
				<ToggleGroupItem
					key={name}
					value={name}
					className="text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground"
				>
					{BACKEND_LABELS[name]}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
