import { ORPCError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouteContext } from "@tanstack/react-router";
import { useTranslations } from "use-intl";

import { apis } from "@/lib/api";
import { StorageRefusedError, uploadPicture } from "@/lib/upload-picture";

export interface ProductValues {
	name: string;
	description: string;
	price: string;
	stock: string;
	picture: File | null;
}

// creates or updates the product, then sends the picture when one was chosen
export function useSaveProduct(
	productId: string | null,
	onSaved: (id: string) => void,
) {
	const t = useTranslations();
	const { backend } = useRouteContext({ from: "__root__" });
	const queryClient = useQueryClient();

	const save = useMutation({
		mutationFn: async (values: ProductValues) => {
			const api = apis[backend];
			const fields = {
				name: values.name,
				description: values.description,
				priceCents: Math.round(Number(values.price) * 100),
				stock: Number(values.stock),
			};
			const { data } =
				productId === null
					? await api.products.create.call(fields)
					: await api.products.update.call({ id: productId, ...fields });
			// before the picture, so a failed upload does not create the product twice
			onSaved(data.id);
			if (values.picture) {
				await uploadPicture(api, data.id, values.picture);
			}
		},
		onSettled: async () => queryClient.invalidateQueries(),
	});

	const refusal = () => {
		if (save.error instanceof ORPCError) {
			return save.error.message;
		}
		return save.error instanceof StorageRefusedError
			? t("admin.uploadFailed")
			: t("shop.unreachable");
	};

	return { save, error: save.isError ? refusal() : null };
}
