import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Product } from '@/types';
import { api } from '@/lib/api';

interface CartContextValue {
  wishlist: Record<string, boolean>;
  box: Product[];
  isWishlisted: (id: string) => boolean;
  isInBox: (id: string) => boolean;
  toggleWishlist: (product: Product) => void;
  toggleBox: (product: Product) => void;
  clearBox: () => void;
  boxFee: number;
  boxTotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const BOX_FEE = 12;

export function CartProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('lumiere_wishlist') || '{}');
    } catch {
      return {};
    }
  });
  const [box, setBox] = useState<Product[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('lumiere_box') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('lumiere_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('lumiere_box', JSON.stringify(box));
  }, [box]);

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const next = { ...prev, [product.id]: !prev[product.id] };
      api.logActivity(
        next[product.id] ? 'wishlist_added' : 'wishlist_removed',
        `${next[product.id] ? 'Added' : 'Removed'} "${product.name}" ${next[product.id] ? 'to' : 'from'} wishlist`,
        { productId: product.id, productName: product.name }
      );
      return next;
    });
  };

  const toggleBox = (product: Product) => {
    setBox((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      const next = exists ? prev.filter((p) => p.id !== product.id) : [...prev, product];
      api.logActivity(
        exists ? 'box_removed' : 'box_added',
        `${exists ? 'Removed' : 'Added'} "${product.name}" ${exists ? 'from' : 'to'} gift box`,
        { productId: product.id, productName: product.name }
      );
      return next;
    });
  };

  const clearBox = () => setBox([]);

  const boxTotal = box.reduce((sum, p) => sum + p.price, 0) + (box.length > 0 ? BOX_FEE : 0);

  return (
    <CartContext.Provider
      value={{
        wishlist,
        box,
        isWishlisted: (id) => Boolean(wishlist[id]),
        isInBox: (id) => box.some((p) => p.id === id),
        toggleWishlist,
        toggleBox,
        clearBox,
        boxFee: BOX_FEE,
        boxTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
