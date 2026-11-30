import type { EmailPropsMap } from "@repo/shared/email";

export const EMAIL_PREVIEW_WEB_ORIGIN = "http://localhost:4000";

// what the email preview shows
export const EMAIL_SAMPLE_PROPS: EmailPropsMap = {
	welcome: { name: "Sam" },
	orderConfirmation: {
		name: "Sam",
		orderId: "9a1c4e7b-2f64-4c1a-9a53-0d6f1b8e4a21",
		items: [
			{
				productName: "Mechanical keyboard",
				quantity: 1,
				unitPriceCents: 8900,
			},
			{ productName: "Mug", quantity: 2, unitPriceCents: 1400 },
		],
		totalCents: 11_700,
	},
};
