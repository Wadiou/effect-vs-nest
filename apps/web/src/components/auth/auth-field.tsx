import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import type { ComponentProps } from "react";

export function AuthField({
	label,
	error,
	...input
}: ComponentProps<typeof Input> & {
	id: string;
	label: string;
	error: string | undefined;
}) {
	return (
		<div className="grid gap-2">
			<Label htmlFor={input.id}>{label}</Label>
			<Input aria-invalid={error !== undefined} {...input} />
			{error === undefined ? null : (
				<span className="text-destructive text-xs">{error}</span>
			)}
		</div>
	);
}
