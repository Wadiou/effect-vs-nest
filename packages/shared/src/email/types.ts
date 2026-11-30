import type { SupportedLocale } from "../i18n/index.js";

// what each email needs to be written
export interface EmailPropsMap {
	welcome: { name: string };
	orderConfirmation: {
		name: string;
		orderId: string;
		items: {
			productName: string;
			quantity: number;
			unitPriceCents: number;
		}[];
		totalCents: number;
	};
}

export type EmailType = keyof EmailPropsMap;

// one email to send, as it waits in the queue
export type EmailJob = {
	[Type in EmailType]: {
		type: Type;
		to: string;
		locale: SupportedLocale;
		props: EmailPropsMap[Type];
	};
}[EmailType];
