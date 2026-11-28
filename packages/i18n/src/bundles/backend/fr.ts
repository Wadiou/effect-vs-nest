import { errors } from "../../backend/errors/fr.js";
import { success } from "../../backend/success/fr.js";

export const messages = {
	errors,
	success,
} as const;

export default messages;
