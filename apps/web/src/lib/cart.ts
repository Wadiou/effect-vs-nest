import { create } from "zustand";
import { persist } from "zustand/middleware";

// the most the contract takes for one line of an order
export const MAX_QUANTITY = 99;

interface Cart {
	// how many of each product, by product id
	quantities: Record<string, number>;
	setQuantity: (productId: string, quantity: number) => void;
	remove: (productId: string) => void;
	// after an order is placed
	clear: () => void;
}

export const useCart = create<Cart>()(
	persist(
		(set) => ({
			quantities: {},
			setQuantity: (productId, quantity) => {
				set(({ quantities }) => ({
					quantities: { ...quantities, [productId]: quantity },
				}));
			},
			clear: () => {
				set({ quantities: {} });
			},
			remove: (productId) => {
				set(({ quantities }) => ({
					quantities: Object.fromEntries(
						Object.entries(quantities).filter(([id]) => id !== productId),
					),
				}));
			},
		}),
		// saved in localStorage, so it survives a reload
		{ name: "cart" },
	),
);

export const countItems = ({ quantities }: Cart) =>
	Object.values(quantities).reduce((sum, quantity) => sum + quantity, 0);
