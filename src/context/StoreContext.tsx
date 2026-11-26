import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getHiddenSeedIds, SEED_PRODUCTS } from '../data/seedProducts';
import { supabase } from '../lib/supabase';
import type { CartItem, Product } from '../types';

interface StoreContextValue {
  products: Product[];
  loadingProducts: boolean;
  refreshProducts: () => Promise<void>;
  cart: CartItem[];
  addToBag: (product: Product, size: string, quantity?: number) => void;
  updateQuantity: (productId: string, size: string, delta: number) => void;
  removeFromBag: (productId: string, size: string) => void;
  clearBag: () => void;
  totalItems: number;
  totalAmount: number;
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
  selectedProduct: Product | null;
  openProduct: (product: Product) => void;
  closeProduct: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const BAG_STORAGE_KEY = 'marko_fashion_bag_v1';
const PRODUCTS_CHANNEL_NAME = 'marko_products_sync';

function normalizeSizes(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return ['M', 'L'];
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(BAG_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore corrupted localStorage
    }
    return [];
  });

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const refreshProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        const normalized: Product[] = data.map((row) => ({
          id: String(row.id),
          title: String(row.title),
          price: Number(row.price) || 0,
          category:
            row.category === 'Denim & Trousers' || row.category === 'Boys'
              ? 'Denim & Trousers'
              : 'Shirts & Tops',
          sizes: normalizeSizes(row.sizes),
          description: String(row.description || ''),
          image_url: String(row.image_url || ''),
          created_at: row.created_at ? String(row.created_at) : undefined,
        }));
        const hiddenIds = getHiddenSeedIds();
        const dbTitles = new Set(
          normalized.map((p) => p.title.trim().toLowerCase())
        );
        const remainingSeeds = SEED_PRODUCTS.filter(
          (s) =>
            !hiddenIds.has(s.id) && !dbTitles.has(s.title.trim().toLowerCase())
        );
        setProducts([...normalized, ...remainingSeeds]);
      } else {
        const hiddenIds = getHiddenSeedIds();
        setProducts(SEED_PRODUCTS.filter((s) => !hiddenIds.has(s.id)));
      }
    } catch {
      const hiddenIds = getHiddenSeedIds();
      setProducts(SEED_PRODUCTS.filter((s) => !hiddenIds.has(s.id)));
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    refreshProducts();

    // Instant cross-tab sync via BroadcastChannel
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(PRODUCTS_CHANNEL_NAME);
      bc.onmessage = () => {
        refreshProducts();
      };
    }

    // Instant live sync via Supabase Realtime when products table changes
    const channel = supabase
      .channel('products-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          refreshProducts();
        }
      )
      .subscribe();

    return () => {
      bc?.close();
      supabase.removeChannel(channel);
    };
  }, [refreshProducts]);

  const addToBag = useCallback((product: Product, size: string, quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.product.id === product.id && item.size === size
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { product, size, quantity }];
    });
  }, []);

  const updateQuantity = useCallback(
    (productId: string, size: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.product.id === productId && item.size === size) {
              const nextQty = item.quantity + delta;
              return nextQty > 0 ? { ...item, quantity: nextQty } : null;
            }
            return item;
          })
          .filter((item): item is CartItem => item !== null)
      );
    },
    []
  );

  const removeFromBag = useCallback((productId: string, size: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.size === size)
      )
    );
  }, []);

  const clearBag = useCallback(() => setCart([]), []);

  const openProduct = useCallback((product: Product) => {
    setSelectedProduct(product);
  }, []);

  const closeProduct = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalAmount = useMemo(
    () =>
      cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      products,
      loadingProducts,
      refreshProducts,
      cart,
      addToBag,
      updateQuantity,
      removeFromBag,
      clearBag,
      totalItems,
      totalAmount,
      isBagOpen,
      setIsBagOpen,
      selectedProduct,
      openProduct,
      closeProduct,
    }),
    [
      products,
      loadingProducts,
      refreshProducts,
      cart,
      addToBag,
      updateQuantity,
      removeFromBag,
      clearBag,
      totalItems,
      totalAmount,
      isBagOpen,
      selectedProduct,
      openProduct,
      closeProduct,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
