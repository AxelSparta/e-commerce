"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useAuth } from "@clerk/nextjs";
import { getCartAction } from "@/actions/cart.actions";
import type { SerializedCartWithItems } from "@/types/prisma";

interface CartContextType {
  cartCount: number;
  refreshCart: () => Promise<void>;
  isCartLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider(props: { children: ReactNode }) {
  const [cartCount, setCartCount] = useState(0);
  const [isCartLoading, setIsCartLoading] = useState(false);
  const { isSignedIn } = useAuth();

  const refreshCart = useCallback(async () => {
    if (isSignedIn) {
      setIsCartLoading(true);
      try {
        const cart = (await getCartAction()) as SerializedCartWithItems | null;
        const count =
          cart?.items?.reduce((acc: number, item) => acc + item.quantity, 0) ||
          0;
        setCartCount(count);
      } catch (error) {
        console.error("Error refreshing cart:", error);
      } finally {
        setIsCartLoading(false);
      }
    } else {
      setCartCount(0);
    }
  }, [isSignedIn]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  return (
    <CartContext.Provider value={{ cartCount, refreshCart, isCartLoading }}>
      {props.children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
