import { IMAGE_CONTENT_TYPES, IMAGE_MAX_BYTES } from "@repo/shared/storage";
import { useTranslations } from "use-intl";
import { z } from "zod";

// the form's fields, as typed; the limits are the contract's
export function useProductSchema() {
	const t = useTranslations("admin.errors");

	return z.object({
		name: z.string().trim().min(1, t("name")).max(120, t("name")),
		description: z.string().max(2000, t("description")),
		// in dollars, with at most two decimals
		price: z
			.string()
			.regex(/^\d+(?:\.\d{1,2})?$/u, t("price"))
			.refine((value) => Number(value) <= 100_000, t("price")),
		stock: z
			.string()
			.regex(/^\d+$/u, t("stock"))
			.refine((value) => Number(value) <= 1_000_000, t("stock")),
		picture: z
			.file()
			.mime([...IMAGE_CONTENT_TYPES], t("pictureType"))
			.max(IMAGE_MAX_BYTES, t("pictureSize"))
			.nullable(),
	});
}
