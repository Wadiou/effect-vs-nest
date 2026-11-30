import type { DeepStringify } from "../../types.js";
import type { BaseEmailMessages } from "./en.js";

const fr: DeepStringify<BaseEmailMessages> = {
	welcome: {
		subject: "Bienvenue sur Effect vs Nest",
		preview: "Votre compte est prêt.",
		heading: "Bienvenue, {{name}}",
		body: "Votre compte est prêt. Parcourez la boutique et passez votre première commande.",
		button: "Voir les produits",
	},
	orderConfirmation: {
		subject: "Votre commande {{number}}",
		preview: "Nous avons reçu votre commande.",
		heading: "Merci, {{name}}",
		body: "Nous avons reçu votre commande {{number}}. Il n’y a pas de paiement.",
		total: "Total",
		button: "Voir votre commande",
	},
};

export default fr;
