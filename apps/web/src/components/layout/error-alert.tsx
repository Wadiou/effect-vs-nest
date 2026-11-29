import { Alert } from "@repo/ui/components/alert";

export function ErrorAlert({ message }: { message: string }) {
	return (
		<Alert variant="destructive" className="border-destructive">
			{message}
		</Alert>
	);
}
