import { create } from "zustand";

import {
  addCartItem,
  CartResponse,
  deleteCartItem,
  getCart,
  ProductListItem,
  updateCartItem,
} from "@/services/api";

function money(n: number): string {
  return n.toFixed(2);
}

function optimisticAdd(
  prev: CartResponse | null,
  product: ProductListItem,
  qty: number,
): CartResponse {
  const items = prev?.items ? prev.items.map((i) => ({ ...i })) : [];
  const idx = items.findIndex((i) => i.product.id === product.id);
  const unit = parseFloat(product.price);
  if (idx >= 0) {
    const nq = items[idx].quantity + qty;
    items[idx] = {
      ...items[idx],
      quantity: nq,
      line_total: money(unit * nq),
    };
  } else {
    items.push({
      id: `optimistic-${product.id}`,
      quantity: qty,
      line_total: money(unit * qty),
      product,
    });
  }
  const total = money(items.reduce((s, i) => s + parseFloat(i.line_total), 0));
  return { items, total };
}

function optimisticQty(
  prev: CartResponse | null,
  itemId: string,
  quantity: number,
): CartResponse | null {
  if (!prev) return null;
  const items = prev.items.map((i) => {
    if (i.id !== itemId) return i;
    const unit = parseFloat(i.product.price);
    return {
      ...i,
      quantity,
      line_total: money(unit * quantity),
    };
  });
  const total = money(items.reduce((s, i) => s + parseFloat(i.line_total), 0));
  return { items, total };
}

function optimisticRemove(
  prev: CartResponse | null,
  itemId: string,
): CartResponse | null {
  if (!prev) return null;
  const items = prev.items.filter((i) => i.id !== itemId);
  const total = money(items.reduce((s, i) => s + parseFloat(i.line_total), 0));
  return { items, total };
}

type CartState = {
  cart: CartResponse | null;
  loading: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  hydrate: () => Promise<void>;
  setCart: (c: CartResponse) => void;
  addProduct: (product: ProductListItem, quantity?: number) => Promise<void>;
  setQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
};

export const useCartStore = create<CartState>((set, get) => ({
  cart: null,
  loading: false,
  open: false,
  setOpen: (open) => set({ open }),
  hydrate: async () => {
    set({ loading: true });
    try {
      const cart = await getCart();
      set({ cart, loading: false });
    } catch {
      set({ loading: false });
    }
  },
  setCart: (cart) => set({ cart }),
  addProduct: async (product, quantity = 1) => {
    const prev = get().cart;
    set({ cart: optimisticAdd(prev, product, quantity) });
    try {
      const cart = await addCartItem(product.id, quantity);
      set({ cart });
    } catch (e) {
      set({ cart: prev });
      throw e;
    }
  },
  setQuantity: async (itemId, quantity) => {
    const prev = get().cart;
    const guess = optimisticQty(prev, itemId, quantity);
    if (guess) set({ cart: guess });
    try {
      const cart = await updateCartItem(itemId, quantity);
      set({ cart });
    } catch (e) {
      set({ cart: prev });
      throw e;
    }
  },
  removeItem: async (itemId) => {
    const prev = get().cart;
    const guess = optimisticRemove(prev, itemId);
    if (guess) set({ cart: guess });
    try {
      await deleteCartItem(itemId);
      const cart = await getCart();
      set({ cart });
    } catch (e) {
      set({ cart: prev });
      throw e;
    }
  },
}));
