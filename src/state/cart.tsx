import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { productById, type Product } from '../data/products';

const STORAGE_KEY = 'asi-prime:cart:v1';
export const MAX_QTY = 999;

export interface CartLine { id: string; qty: number }
type Action =
  | { type: 'add'; id: string; qty?: number }
  | { type: 'set'; id: string; qty: number }
  | { type: 'remove'; id: string }
  | { type: 'clear' }
  | { type: 'hydrate'; lines: CartLine[] };

const clampQty = (n: number) => Math.max(1, Math.min(MAX_QTY, Math.floor(n)));

function reducer(state: CartLine[], a: Action): CartLine[] {
  switch (a.type) {
    case 'add': {
      if (!productById.has(a.id)) return state;
      const add = a.qty ?? 1;
      const found = state.find((l) => l.id === a.id);
      return found
        ? state.map((l) => (l.id === a.id ? { ...l, qty: clampQty(l.qty + add) } : l))
        : [...state, { id: a.id, qty: clampQty(add) }];
    }
    case 'set':
      if (!Number.isFinite(a.qty)) return state;
      if (a.qty <= 0) return state.filter((l) => l.id !== a.id);
      return state.map((l) => (l.id === a.id ? { ...l, qty: clampQty(a.qty) } : l));
    case 'remove':
      return state.filter((l) => l.id !== a.id);
    case 'clear':
      return [];
    case 'hydrate':
      return a.lines;
  }
}

/** Read and validate persisted cart; drops unknown products and bad quantities. */
function load(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed.flatMap((x) => {
      if (!x || typeof x !== 'object') return [];
      const { id, qty } = x as Record<string, unknown>;
      if (typeof id !== 'string' || !productById.has(id) || seen.has(id)) return [];
      if (typeof qty !== 'number' || !Number.isFinite(qty) || qty < 1) return [];
      seen.add(id);
      return [{ id, qty: clampQty(qty) }];
    });
  } catch {
    return [];
  }
}

interface CartValue {
  lines: (CartLine & { product: Product })[];
  totalUnits: number;
  qtyOf: (id: string) => number;
  add: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  // persist
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable — cart still works for this session */
    }
  }, [state]);

  // keep tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) dispatch({ type: 'hydrate', lines: load() });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const add = useCallback((id: string, qty?: number) => dispatch({ type: 'add', id, qty }), []);
  const setQty = useCallback((id: string, qty: number) => dispatch({ type: 'set', id, qty }), []);
  const remove = useCallback((id: string) => dispatch({ type: 'remove', id }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);

  const value = useMemo<CartValue>(() => {
    const lines = state.flatMap((l) => {
      const product = productById.get(l.id);
      return product ? [{ ...l, product }] : [];
    });
    return {
      lines,
      totalUnits: lines.reduce((s, l) => s + l.qty, 0),
      qtyOf: (id) => state.find((l) => l.id === id)?.qty ?? 0,
      add,
      setQty,
      remove,
      clear,
    };
  }, [state, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
