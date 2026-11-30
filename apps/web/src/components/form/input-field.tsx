import { Input } from "@repo/ui/components/input";
import type { ComponentProps } from "react";

import { Field } from "./field";

export function InputField({
	label,
	error,
	...input
}: ComponentProps<typeof Input> & {
	id: string;
	label: string;
	error: string | undefined;
}) {
	return (
		<Field id={input.id} label={label} error={error}>
			<Input aria-invalid={error !== undefined} {...input} />
		</Field>
	);
}
