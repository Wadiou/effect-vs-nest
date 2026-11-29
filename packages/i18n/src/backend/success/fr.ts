import type { DeepStringify } from "../../types.js";
import type { SuccessMessages } from "./en.js";

export const success: DeepStringify<SuccessMessages> = {
	SUCCESS: "Opération réussie.",
	PRODUCT_CREATED: "Produit créé.",
	PRODUCT_UPDATED: "Produit mis à jour.",
	ORDER_PLACED: "Commande passée.",
	ORDER_CANCELLED: "Commande annulée.",
	UPLOAD_INITIATED: "Envoi démarré.",
	UPLOAD_COMPLETED: "Image enregistrée.",
};
