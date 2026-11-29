import { z } from "zod";

import {
	DEFAULT_LOCALE,
	isValidLocale,
	SUPPORTED_LOCALES,
} from "../i18n/index.js";

export const USER_ROLES = ["customer", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

// the columns we add to Better Auth's user, for both backends and the web client
export const USER_ADDITIONAL_FIELDS = {
	// input: false, so nobody can sign up as an admin
	role: {
		type: [...USER_ROLES],
		required: false as const,
		input: false as const,
		defaultValue: "customer",
	},
	locale: {
		type: [...SUPPORTED_LOCALES],
		required: false as const,
		input: true as const,
		defaultValue: DEFAULT_LOCALE,
		validator: { input: z.string().refine(isValidLocale) },
	},
};
