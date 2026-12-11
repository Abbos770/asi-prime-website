import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

interface UiValue {
  searchOpen: boolean;
  cartOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  setCartOpen: (v: boolean) => void;
}
const UiContext = createContext<UiValue | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const value = useMemo(() => ({ searchOpen, cartOpen, setSearchOpen, setCartOpen }), [searchOpen, cartOpen]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used inside <UiProvider>');
  return ctx;
}
