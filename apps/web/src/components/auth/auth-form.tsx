import { Button } from "@repo/ui/components/button";
import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouteContext, useRouter } from "@tanstack/react-router";
import { useTranslations } from "use-intl";

import { InputField } from "@/components/form/input-field";
import { ErrorAlert } from "@/components/layout/error-alert";
import { LocalizedLink, useLocalizedNavigate } from "@/i18n/navigation";
import { authClients } from "@/lib/auth/client";
import { useAuthSchema } from "@/lib/validations/auth";

type Mode = "login" | "signup";

interface Values {
	name: string;
	email: string;
	password: string;
}

// signs in or up, then opens the page the person came from
function useAuthMutation(mode: Mode, redirect: string | undefined) {
	const { backend } = useRouteContext({ from: "__root__" });
	const queryClient = useQueryClient();
	const router = useRouter();
	const navigate = useLocalizedNavigate();

	return useMutation({
		mutationFn: async ({ name, email, password }: Values) => {
			const client = authClients[backend];
			const { error } =
				mode === "signup"
					? await client.signUp.email({ name, email, password })
					: await client.signIn.email({ email, password });
			// Better Auth's message is already in the visitor's language
			return error?.message ?? null;
		},
		onSuccess: (refusal) => {
			if (refusal !== null) {
				return;
			}
			// nothing kept from before belongs to this account
			queryClient.removeQueries();
			if (redirect === undefined) {
				navigate({ to: "/" });
				return;
			}
			// the whole path, with its language, as it was left
			router.history.push(redirect);
		},
	});
}

export function AuthForm({
	mode,
	redirect,
}: {
	mode: Mode;
	redirect: string | undefined;
}) {
	const t = useTranslations();
	const schema = useAuthSchema(mode);
	const submit = useAuthMutation(mode, redirect);
	const signUp = mode === "signup";
	const title = t(signUp ? "auth.signUp" : "auth.signIn");

	const form = useForm({
		defaultValues: { name: "", email: "", password: "" },
		validators: { onSubmit: schema },
		onSubmit: ({ value }) => {
			submit.mutate(value);
		},
	});

	const refusal = submit.isError ? t("shop.unreachable") : submit.data;

	return (
		<main className="mx-auto max-w-100 px-4 py-16">
			<form
				noValidate
				className="flex flex-col gap-4 border p-6"
				onSubmit={(event) => {
					event.preventDefault();
					void form.handleSubmit();
				}}
			>
				<h1 className="text-xl font-semibold">{title}</h1>
				{signUp ? (
					<form.Field name="name">
						{(field) => (
							<InputField
								id="name"
								autoComplete="name"
								label={t("auth.name")}
								value={field.state.value}
								error={field.state.meta.errors[0]?.message}
								onBlur={field.handleBlur}
								onChange={(event) => {
									field.handleChange(event.target.value);
								}}
							/>
						)}
					</form.Field>
				) : null}
				<form.Field name="email">
					{(field) => (
						<InputField
							id="email"
							type="email"
							dir="ltr"
							autoComplete="email"
							label={t("auth.email")}
							value={field.state.value}
							error={field.state.meta.errors[0]?.message}
							onBlur={field.handleBlur}
							onChange={(event) => {
								field.handleChange(event.target.value);
							}}
						/>
					)}
				</form.Field>
				<form.Field name="password">
					{(field) => (
						<InputField
							id="password"
							type="password"
							dir="ltr"
							autoComplete={signUp ? "new-password" : "current-password"}
							label={t("auth.password")}
							value={field.state.value}
							error={field.state.meta.errors[0]?.message}
							onBlur={field.handleBlur}
							onChange={(event) => {
								field.handleChange(event.target.value);
							}}
						/>
					)}
				</form.Field>
				{typeof refusal === "string" ? <ErrorAlert message={refusal} /> : null}
				<Button type="submit" disabled={submit.isPending}>
					{title}
				</Button>
				<LocalizedLink
					to={signUp ? "/login" : "/signup"}
					search={{ redirect }}
					className="text-muted-foreground self-center underline underline-offset-2"
				>
					{t(signUp ? "auth.haveAccount" : "auth.createAccount")}
				</LocalizedLink>
			</form>
		</main>
	);
}
