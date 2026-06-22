"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine, Product } from "@/lib/types";

interface CartState {
  restaurantId: string | null;
  lines: CartLine[];
  add: (p: Product, restaurantId: string) => void;
  inc: (productId: string) => void;
  dec: (productId: string) => void;
  remove: (productId: string) => void;
  clear: () => void;
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
}

const CartContext = createContext<CartState | null>(null);
const STORAGE_KEY = "krunch_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Carica dallo storage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setRestaurantId(parsed.restaurantId ?? null);
        setLines(parsed.lines ?? []);
      }
    } catch {}
    setHydrated(true);
  }, []);

  // Salva nello storage
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ restaurantId, lines }));
  }, [restaurantId, lines, hydrated]);

  function add(p: Product, rid: string) {
    setLines((prev) => {
      // Carrello legato a un solo ristorante per volta
      if (restaurantId && restaurantId !== rid) {
        setRestaurantId(rid);
        return [lineFrom(p)];
      }
      if (!restaurantId) setRestaurantId(rid);
      const found = prev.find((l) => l.product_id === p.id);
      if (found) {
        return prev.map((l) =>
          l.product_id === p.id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [...prev, lineFrom(p)];
    });
    setOpen(true);
  }

  function lineFrom(p: Product): CartLine {
    return {
      product_id: p.id,
      name: p.name,
      price: Number(p.price),
      image_url: p.image_url,
      quantity: 1,
    };
  }

  function inc(id: string) {
    setLines((prev) =>
      prev.map((l) =>
        l.product_id === id ? { ...l, quantity: l.quantity + 1 } : l
      )
    );
  }

  function dec(id: string) {
    setLines((prev) =>
      prev
        .map((l) =>
          l.product_id === id ? { ...l, quantity: l.quantity - 1 } : l
        )
        .filter((l) => l.quantity > 0)
    );
  }

  function remove(id: string) {
    setLines((prev) => prev.filter((l) => l.product_id !== id));
  }

  function clear() {
    setLines([]);
    setRestaurantId(null);
  }

  const subtotal = useMemo(
    () => lines.reduce((s, l) => s + l.price * l.quantity, 0),
    [lines]
  );
  const count = useMemo(
    () => lines.reduce((s, l) => s + l.quantity, 0),
    [lines]
  );

  return (
    <CartContext.Provider
      value={{
        restaurantId,
        lines,
        add,
        inc,
        dec,
        remove,
        clear,
        count,
        subtotal,
        open,
        setOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve stare dentro <CartProvider>");
  return ctx;
}
