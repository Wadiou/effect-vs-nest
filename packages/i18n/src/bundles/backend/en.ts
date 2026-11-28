import { errors } from "../../backend/errors/en.js";
import { success } from "../../backend/success/en.js";

export const messages = {
	errors,
	success,
} as const;

export type BaseBackendMessages = typeof messages;

export default messages;
