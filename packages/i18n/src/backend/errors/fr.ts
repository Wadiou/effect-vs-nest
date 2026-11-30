import type { DeepStringify } from "../../types.js";
import type { ErrorsMessages } from "./en.js";

export const errors: DeepStringify<ErrorsMessages> = {
	UNAUTHORIZED: "Vous devez être connecté pour effectuer cette action.",
	FORBIDDEN: "Vous n'avez pas l'autorisation d'effectuer cette action.",
	TOO_MANY_REQUESTS: "Trop de requêtes. Réessayez dans un instant.",
	PRODUCT_NOT_FOUND: "Produit introuvable.",
	OUT_OF_STOCK: "Stock insuffisant.",
	ORDER_NOT_FOUND: "Commande introuvable.",
	ORDER_NOT_CANCELLABLE: "Cette commande ne peut pas être annulée.",
	UPLOAD_NOT_FOUND: "Envoi introuvable.",
	UPLOAD_FORBIDDEN: "Vous ne pouvez pas terminer cet envoi.",
	UPLOAD_EXPIRED: "Cet envoi a expiré.",
	UPLOAD_VALIDATION_FAILED: "Le fichier n'est pas une image valide.",
	UPLOAD_INITIATE_FAILED: "Impossible de démarrer l'envoi.",
	UPLOAD_COMPLETE_FAILED: "Impossible de terminer l'envoi.",
};
