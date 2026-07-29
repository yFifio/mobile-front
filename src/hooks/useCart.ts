import { create } from 'zustand';
import type { CartItem, Product } from '../types';

interface CartStore {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCart = create<CartStore>((set, get) => ({
  items: [],

  addItem: (product: Product) => {
    set((state) => {
      // Validar que o produto tem preço
      if (!product || product.price === undefined || product.price === null) {
        console.warn('[useCart] Tentativa de adicionar produto sem preço:', product);
        return state;
      }
      
      const existingItem = state.items.find((item) => item.product.id === product.id);
      let updatedItems: CartItem[];

      if (existingItem) {
        updatedItems = state.items.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        updatedItems = [...state.items, { product, quantity: 1 }];
      }

      return { items: updatedItems };
    });
  },

  removeItem: (productId: number) => {
    set((state) => {
      const updatedItems = state.items.filter((item) => item.product.id !== productId);
      return { items: updatedItems };
    });
  },

  updateQuantity: (productId: number, quantity: number) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }

    set((state) => {
      const updatedItems = state.items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      );
      return { items: updatedItems };
    });
  },

  clearCart: () => {
    set({ items: [] });
  },

  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },

  getTotalPrice: () => {
    return get().items.reduce((total, item) => {
      const discount = item.product.discount_percent || 0;
      const price = item.product.price ?? 0;
      const unitPrice = price * (1 - discount / 100);
      return total + unitPrice * item.quantity;
    }, 0);
  },
}));
