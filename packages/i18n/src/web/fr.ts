import type { DeepStringify } from "../types.js";
import type { WebMessages } from "./en.js";

const fr: DeepStringify<WebMessages> = {
	app: {
		name: "Effect vs Nest",
		tagline: "Une boutique, deux backends",
	},
	header: {
		pages: "Pages",
		shop: "Boutique",
		backend: "Backend",
		language: "Langue",
	},
	shop: {
		title: "La même boutique, sur NestJS et sur Effect",
		intro:
			"Parcourez, commandez et annulez comme d'habitude. Changez de backend dans l'en-tête à tout moment : les données restent, seul le serveur qui vous répond change.",
		products: "{count, plural, one {# produit} other {# produits}}",
		loading: "Chargement",
		unreachable: "Le backend n'a pas répondu.",
	},
	errors: {
		notFound: "Page introuvable",
		unexpected: "Une erreur est survenue.",
		backToShop: "Retour à la boutique",
	},
};

export default fr;
