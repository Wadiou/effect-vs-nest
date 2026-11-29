import { Button } from "@repo/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { useQueryClient } from "@tanstack/react-query";
import { useRouteContext, useRouter } from "@tanstack/react-router";
import { ChevronDownIcon } from "lucide-react";
import { useTranslations } from "use-intl";

import { useLocalizedNavigate } from "@/i18n/navigation";
import { authClients } from "@/lib/auth/client";

export function AccountMenu({ name }: { name: string }) {
	const t = useTranslations("header");
	const { backend } = useRouteContext({ from: "__root__" });
	const queryClient = useQueryClient();
	const router = useRouter();
	const navigate = useLocalizedNavigate();

	const signOut = async () => {
		await authClients[backend].signOut();
		// the account's orders must not stay in memory
		queryClient.removeQueries();
		navigate({ to: "/" });
		// reads the session again, also when already on that page
		await router.invalidate();
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
				<span className="max-w-32 truncate">{name}</span>
				<ChevronDownIcon />
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-50">
				<DropdownMenuItem onClick={() => void signOut()}>
					{t("signOut")}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
