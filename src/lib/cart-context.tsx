import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { OrderItem, OrderItemOption } from "@/lib/types";
import { uid } from "@/lib/format";

export type CartLine = {
  key: string;
  type: "product" | "combo";
  ref_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  options: OrderItemOption[];
  notes: string;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (line: Omit<CartLine, "key">) => void;
  remove: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ slug, children }: { slug: string; children: ReactNode }) {
  const storageKey = `cart:${slug}`;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setLines(JSON.parse(raw) as CartLine[]);
    } catch {
      /* noop */
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(lines));
    } catch {
      /* noop */
    }
  }, [lines, storageKey]);

  const add = (line: Omit<CartLine, "key">) => {
    setLines((prev) => {
      const sameIndex = prev.findIndex(
        (l) =>
          l.ref_id === line.ref_id &&
          l.type === line.type &&
          l.notes === line.notes &&
          JSON.stringify(l.options) === JSON.stringify(line.options),
      );
      if (sameIndex >= 0) {
        const next = [...prev];
        next[sameIndex] = { ...next[sameIndex], quantity: next[sameIndex].quantity + line.quantity };
        return next;
      }
      return [...prev, { ...line, key: uid() }];
    });
  };

  const remove = (key: string) => setLines((prev) => prev.filter((l) => l.key !== key));

  const setQuantity = (key: string, quantity: number) => {
    setLines((prev) =>
      quantity <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, quantity } : l)),
    );
  };

  const clear = () => setLines([]);

  const { count, subtotal } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    for (const l of lines) {
      count += l.quantity;
      subtotal += l.quantity * (l.unit_price + l.options.reduce((s, o) => s + o.price, 0));
    }
    return { count, subtotal };
  }, [lines]);

  const value: CartContextValue = { lines, count, subtotal, add, remove, setQuantity, clear, isOpen, setOpen };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve ser usado dentro de CartProvider");
  return ctx;
}

export function lineToOrderItem(line: CartLine): OrderItem {
  return {
    id: uid(),
    type: line.type,
    ref_id: line.ref_id,
    name: line.name,
    quantity: line.quantity,
    unit_price: line.unit_price,
    options: line.options,
    notes: line.notes,
    total: line.quantity * (line.unit_price + line.options.reduce((s, o) => s + o.price, 0)),
  };
}