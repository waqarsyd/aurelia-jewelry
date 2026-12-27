'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  CutShape,
  GemstoneId,
  MetalId,
  SettingStyle,
} from '@/data/products';

export interface CartItem {
  cartId: string;
  sku: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  category: string;
  metal: MetalId;
  gemstone: GemstoneId;
  shape: CutShape;
  carat: number;
  setting: SettingStyle;
  size: string;
  engraving: string;
  unitPrice: number;
  quantity: number;
}

export interface WishlistItem {
  wishlistId: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  metal: MetalId;
  gemstone: GemstoneId;
  shape: CutShape;
  carat: number;
  setting: SettingStyle;
  size: string;
  engraving: string;
  price: number;
  savedAt: number;
}

interface AureliaStore {
  cart: CartItem[];
  wishlist: WishlistItem[];
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isCheckoutOpen: boolean;
  addToCart: (item: Omit<CartItem, 'cartId' | 'quantity'>) => void;
  removeFromCart: (cartId: string) => void;
  updateQuantity: (cartId: string, delta: number) => void;
  clearCart: () => void;
  toggleWishlist: (item: Omit<WishlistItem, 'wishlistId' | 'savedAt'>) => void;
  removeFromWishlist: (wishlistId: string) => void;
  setCartOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  setCheckoutOpen: (open: boolean) => void;
}

export const useStore = create<AureliaStore>()(
  persist(
    (set) => ({
      cart: [],
      wishlist: [],
      isCartOpen: false,
      isWishlistOpen: false,
      isCheckoutOpen: false,

      addToCart: (incoming) =>
        set((state) => {
          const signature = `${incoming.sku}|${incoming.size}|${incoming.engraving.trim()}`;
          const existing = state.cart.find(
            (item) => `${item.sku}|${item.size}|${item.engraving.trim()}` === signature
          );
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.cartId === existing.cartId
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
              isCartOpen: true,
            };
          }
          return {
            cart: [
              ...state.cart,
              {
                ...incoming,
                cartId: `${signature}-${Date.now()}`,
                quantity: 1,
              },
            ],
            isCartOpen: true,
          };
        }),

      removeFromCart: (cartId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.cartId !== cartId),
        })),

      updateQuantity: (cartId, delta) =>
        set((state) => ({
          cart: state.cart
            .map((item) =>
              item.cartId === cartId
                ? { ...item, quantity: Math.max(0, item.quantity + delta) }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (incoming) =>
        set((state) => {
          const key = `${incoming.productId}-${incoming.metal}-${incoming.gemstone}-${incoming.shape}-${incoming.carat}-${incoming.setting}`;
          const exists = state.wishlist.find((w) => w.wishlistId === key);
          if (exists) {
            return {
              wishlist: state.wishlist.filter((w) => w.wishlistId !== key),
            };
          }
          return {
            wishlist: [
              {
                ...incoming,
                wishlistId: key,
                savedAt: Date.now(),
              },
              ...state.wishlist,
            ],
          };
        }),

      removeFromWishlist: (wishlistId) =>
        set((state) => ({
          wishlist: state.wishlist.filter((w) => w.wishlistId !== wishlistId),
        })),

      setCartOpen: (open) => set({ isCartOpen: open }),
      setWishlistOpen: (open) => set({ isWishlistOpen: open }),
      setCheckoutOpen: (open) => set({ isCheckoutOpen: open }),
    }),
    {
      name: 'aurelia-atelier-store-v1',
      partialize: (state) => ({ cart: state.cart, wishlist: state.wishlist }),
    }
  )
);
