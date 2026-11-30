import type { Product } from "@repo/contract";
import { IMAGE_CONTENT_TYPES } from "@repo/shared/storage";
import { Button } from "@repo/ui/components/button";
import { Textarea } from "@repo/ui/components/textarea";
import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { useTranslations } from "use-intl";

import { Field } from "@/components/form/field";
import { InputField } from "@/components/form/input-field";
import { ErrorAlert } from "@/components/layout/error-alert";
import { type ProductValues, useSaveProduct } from "@/hooks/use-save-product";
import { useProductSchema } from "@/lib/validations/product";

const valuesOf = (product: Product | null): ProductValues => ({
	name: product?.name ?? "",
	description: product?.description ?? "",
	price: product ? (product.priceCents / 100).toFixed(2) : "",
	stock: product ? String(product.stock) : "",
	picture: null,
});

export function ProductForm({
	product,
	productId,
	onSaved,
}: {
	// what the fields start with
	product: Product | null;
	// what Save updates; null adds a product
	productId: string | null;
	onSaved: (id: string) => void;
}) {
	const t = useTranslations("admin");
	const schema = useProductSchema();
	const { save, error } = useSaveProduct(productId, onSaved);
	// a new number empties the file input
	const [picked, setPicked] = useState(0);

	const form = useForm({
		defaultValues: valuesOf(product),
		validators: { onSubmit: schema },
		onSubmit: ({ value }) => {
			save.mutate(value, {
				onSuccess: () => {
					form.setFieldValue("picture", null);
					setPicked((count) => count + 1);
				},
			});
		},
	});

	return (
		<form
			noValidate
			className="flex max-w-104 flex-[1_1_21rem] flex-col gap-4 border p-6"
			onSubmit={(event) => {
				event.preventDefault();
				void form.handleSubmit();
			}}
		>
			<h2 className="text-base font-semibold">
				{t(productId === null ? "addProduct" : "editProduct")}
			</h2>
			<form.Field name="name">
				{(field) => (
					<InputField
						id="name"
						label={t("name")}
						value={field.state.value}
						error={field.state.meta.errors[0]?.message}
						onChange={(event) => {
							field.handleChange(event.target.value);
						}}
					/>
				)}
			</form.Field>
			<form.Field name="description">
				{(field) => (
					<Field
						id="description"
						label={t("description")}
						error={field.state.meta.errors[0]?.message}
					>
						<Textarea
							id="description"
							rows={3}
							value={field.state.value}
							onChange={(event) => {
								field.handleChange(event.target.value);
							}}
						/>
					</Field>
				)}
			</form.Field>
			<div className="grid grid-cols-2 items-start gap-3">
				<form.Field name="price">
					{(field) => (
						<InputField
							id="price"
							inputMode="decimal"
							dir="ltr"
							className="font-mono"
							label={t("price")}
							value={field.state.value}
							error={field.state.meta.errors[0]?.message}
							onChange={(event) => {
								field.handleChange(event.target.value);
							}}
						/>
					)}
				</form.Field>
				<form.Field name="stock">
					{(field) => (
						<InputField
							id="stock"
							inputMode="numeric"
							dir="ltr"
							className="font-mono"
							label={t("stock")}
							value={field.state.value}
							error={field.state.meta.errors[0]?.message}
							onChange={(event) => {
								field.handleChange(event.target.value);
							}}
						/>
					)}
				</form.Field>
			</div>
			<form.Field name="picture">
				{(field) => (
					<InputField
						key={picked}
						id="picture"
						type="file"
						accept={IMAGE_CONTENT_TYPES.join(",")}
						label={t("picture")}
						error={field.state.meta.errors[0]?.message}
						onChange={(event) => {
							field.handleChange(event.target.files?.[0] ?? null);
						}}
					/>
				)}
			</form.Field>
			<span className="text-muted-foreground text-xs">{t("pictureHint")}</span>
			{error === null ? null : <ErrorAlert message={error} />}
			<Button type="submit" disabled={save.isPending}>
				{t("save")}
			</Button>
			<output className="text-muted-foreground text-center">
				{save.isSuccess ? t("saved") : null}
			</output>
		</form>
	);
}
