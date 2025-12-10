import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistItem {
    productId: string;
    name: string;
    slug: string;
    image: string;
    price: number;
    originalPrice?: number;
    category?: string;
}

interface WishlistStore {
    items: WishlistItem[];
    isOpen: boolean;

    // Actions
    addItem: (item: WishlistItem) => void;
    removeItem: (productId: string) => void;
    toggleItem: (item: WishlistItem) => void;
    isInWishlist: (productId: string) => boolean;
    clearWishlist: () => void;
    openWishlist: () => void;
    closeWishlist: () => void;
    toggleWishlist: () => void;
    getItemCount: () => number;
}

export const useWishlistStore = create<WishlistStore>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,

            addItem: (item) => {
                const { items } = get();
                const exists = items.some((i) => i.productId === item.productId);

                if (!exists) {
                    set({ items: [...items, item] });
                }
            },

            removeItem: (productId) => {
                set({ items: get().items.filter((i) => i.productId !== productId) });
            },

            toggleItem: (item) => {
                const { items, addItem, removeItem } = get();
                const exists = items.some((i) => i.productId === item.productId);

                if (exists) {
                    removeItem(item.productId);
                } else {
                    addItem(item);
                }
            },

            isInWishlist: (productId) => {
                return get().items.some((i) => i.productId === productId);
            },

            clearWishlist: () => {
                set({ items: [] });
            },

            openWishlist: () => {
                set({ isOpen: true });
            },

            closeWishlist: () => {
                set({ isOpen: false });
            },

            toggleWishlist: () => {
                set({ isOpen: !get().isOpen });
            },

            getItemCount: () => {
                return get().items.length;
            },
        }),
        {
            name: "wishlist-storage",
        }
    )
);
