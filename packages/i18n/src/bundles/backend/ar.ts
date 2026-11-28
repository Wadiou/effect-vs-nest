import { errors } from "../../backend/errors/ar.js";
import { success } from "../../backend/success/ar.js";

export const messages = {
	errors,
	success,
} as const;

export default messages;
