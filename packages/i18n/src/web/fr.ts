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
		cart: "Panier",
		backend: "Backend",
		language: "Langue",
		myOrders: "Mes commandes",
		signIn: "Se connecter",
		signOut: "Se déconnecter",
	},
	shop: {
		title: "La même boutique, sur NestJS et sur Effect",
		intro:
			"Parcourez, commandez et annulez comme d'habitude. Changez de backend dans l'en-tête à tout moment : les données restent, seul le serveur qui vous répond change.",
		products: "{count, plural, one {# produit} other {# produits}}",
		loading: "Chargement",
		unreachable: "Le backend n'a pas répondu.",
		search: "Rechercher des produits",
		inStock: "En stock",
		onlyLeft: "Plus que {count}",
		outOfStock: "Épuisé",
		addToCart: "Ajouter au panier",
		added: "Ajouté",
		noResults: "Aucun produit ne correspond.",
		pageOf: "Page {page} sur {pages}",
		previous: "Précédent",
		next: "Suivant",
	},
	product: {
		stockCount: "{count} en stock",
		quantity: "Quantité",
		fewer: "Moins",
		more: "Plus",
	},
	cart: {
		title: "Panier",
		empty: "Votre panier est vide",
		browse: "Voir les produits",
		remove: "Retirer",
		total: "Total",
		noPayment: "Il n'y a pas d'étape de paiement.",
		placeOrder: "Commander",
		signInFirst: "La connexion vous sera d’abord demandée.",
	},
	auth: {
		signIn: "Se connecter",
		signUp: "S’inscrire",
		name: "Nom",
		email: "E-mail",
		password: "Mot de passe",
		createAccount: "Créer un compte",
		haveAccount: "J’ai déjà un compte",
		errors: {
			name: "Saisissez votre nom",
			email: "Saisissez une adresse e-mail valide",
			password: "Saisissez votre mot de passe",
			passwordShort: "Au moins 8 caractères",
		},
	},
	orders: {
		title: "Mes commandes",
		order: "Commande",
		placed: "Passée le",
		items: "Articles",
		statusTitle: "Statut",
		total: "Total",
		line: "{quantity} × {name}",
		status: {
			placed: "Passée",
			cancelled: "Annulée",
		},
		empty: "Vous n’avez pas encore de commande.",
		back: "Retour à mes commandes",
		cancel: "Annuler la commande",
	},
	errors: {
		notFound: "Page introuvable",
		unexpected: "Une erreur est survenue.",
		backToShop: "Retour à la boutique",
	},
};

export default fr;
