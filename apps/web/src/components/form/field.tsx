import { Label } from "@repo/ui/components/label";
import type { ReactNode } from "react";

// a labelled control with its validation message under it
export function Field({
	id,
	label,
	error,
	children,
}: {
	id: string;
	label: string;
	error: string | undefined;
	children: ReactNode;
}) {
	return (
		<div className="grid gap-2">
			<Label htmlFor={id}>{label}</Label>
			{children}
			{error === undefined ? null : (
				<span className="text-destructive text-xs">{error}</span>
			)}
		</div>
	);
}
