import type { DeepStringify } from "../../types.js";
import type { ErrorsMessages } from "./en.js";

export const errors: DeepStringify<ErrorsMessages> = {
	UNAUTHORIZED: "Vous devez être connecté pour effectuer cette action.",
	FORBIDDEN: "Vous n'avez pas l'autorisation d'effectuer cette action.",
	PRODUCT_NOT_FOUND: "Produit introuvable.",
	OUT_OF_STOCK: "Stock insuffisant.",
	ORDER_NOT_FOUND: "Commande introuvable.",
	ORDER_NOT_CANCELLABLE: "Cette commande ne peut pas être annulée.",
};
