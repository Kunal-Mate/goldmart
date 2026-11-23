'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Karat, PriceBreakdown, calculateJewelleryPrice } from '../pricing';
import {
  CatalogProduct,
  MOCK_GOLD_RATES,
  MOCK_PRODUCTS,
  getProductComputedPrice,
} from '../data/mock-catalog';

export interface CartItem {
  id: string; // unique cart line id
  product: CatalogProduct;
  variantId?: string;
  variantSize?: string;
  qty: number;
  lockedRatePerGram: number;
  lockedBreakdown: PriceBreakdown;
  lockedUntil: number; // timestamp in ms (15 minutes from addition)
}

export interface RoomItem {
  productId: string;
  note?: string;
  addedAt: string;
}

export interface UserRoom {
  id: string;
  name: string;
  description: string;
  theme: string;
  occasionDate?: string;
  items: RoomItem[];
  shareToken: string;
  isPublic: boolean;
  createdAt: string;
}

interface PriceRulesState {
  makingChargePercent: number;
  gstGoldPercent: number;
  gstMakingPercent: number;
  isAlternative18Gst: boolean;
}

interface MarketplaceContextType {
  // Rates
  goldRates: Record<Karat, number>;
  rateOverrideLog: { karat: Karat; oldRate: number; newRate: number; reason: string; timestamp: string }[];
  updateGoldRate: (karat: Karat, newRate: number, reason: string) => void;

  // Price Rules (Admin)
  priceRules: PriceRulesState;
  updatePriceRules: (rules: Partial<PriceRulesState>) => void;

  // Cart & 15-Min Price Lock
  cart: CartItem[];
  addToCart: (product: CatalogProduct, variantSize?: string, qty?: number) => void;
  removeFromCart: (cartLineId: string) => void;
  updateCartQty: (cartLineId: string, qty: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  refreshPriceLock: (cartLineId?: string) => void;

  // Wishlist
  wishlist: string[]; // product IDs
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Customer Rooms ("Wedding 2027", "Mom's birthday")
  rooms: UserRoom[];
  createRoom: (name: string, description?: string, occasionDate?: string) => UserRoom;
  addToRoom: (roomId: string, productId: string, note?: string) => void;
  removeFromRoom: (roomId: string, productId: string) => void;
  deleteRoom: (roomId: string) => void;

  // Products
  products: CatalogProduct[];
  getProductBySlug: (slug: string) => CatalogProduct | undefined;
  computeProductPrice: (product: CatalogProduct) => PriceBreakdown;

  // Notification Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

const PRICE_LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [goldRates, setGoldRates] = useState<Record<Karat, number>>(MOCK_GOLD_RATES);
  const [rateOverrideLog, setRateOverrideLog] = useState<
    { karat: Karat; oldRate: number; newRate: number; reason: string; timestamp: string }[]
  >([]);

  const [priceRules, setPriceRules] = useState<PriceRulesState>({
    makingChargePercent: 13,
    gstGoldPercent: 3,
    gstMakingPercent: 5,
    isAlternative18Gst: false,
  });

  const [products] = useState<CatalogProduct[]>(MOCK_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>(['prod-01', 'prod-04']);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Seed default demo rooms: "Wedding 2027" and "Mom's Birthday"
  const [rooms, setRooms] = useState<UserRoom[]>([
    {
      id: 'room-wedding-2027',
      name: 'Wedding 2027 Edit',
      description: 'Bridal gold jewellery pieces & lightweight matching sets',
      theme: 'classic-gold',
      occasionDate: '2027-02-14',
      items: [
        { productId: 'prod-01', note: 'Center solitaire impression band for engagement', addedAt: '2026-11-23T12:00:00.000Z' },
        { productId: 'prod-05', note: 'Daily infinity mangalsutra in 18K gold', addedAt: '2026-11-23T12:00:00.000Z' },
        { productId: 'prod-08', note: 'Stackable slim bangles for mehendi function', addedAt: '2026-11-23T12:00:00.000Z' },
      ],
      shareToken: 'wedding-share-987a',
      isPublic: true,
      createdAt: '2026-11-23T12:00:00.000Z',
    },
    {
      id: 'room-moms-bday',
      name: "Mom's 50th Birthday",
      description: 'Under ₹20,000 timeless gifts for mother',
      theme: 'warm-rose',
      occasionDate: '2026-12-25',
      items: [
        { productId: 'prod-03', note: 'Teardrop pendant in satin gold finish', addedAt: '2026-11-23T12:00:00.000Z' },
        { productId: 'prod-04', note: 'Rose gold star studs', addedAt: '2026-11-23T12:00:00.000Z' },
      ],
      shareToken: 'moms-bday-562b',
      isPublic: true,
      createdAt: '2026-11-23T12:00:00.000Z',
    },
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const computeProductPrice = (product: CatalogProduct): PriceBreakdown => {
    const ratePerGram = goldRates[product.karat];
    return calculateJewelleryPrice(
      ratePerGram,
      product.netWeightG,
      product.karat,
      {
        makingChargePercent: priceRules.makingChargePercent,
        gstGoldPercent: priceRules.gstGoldPercent,
        gstMakingPercent: priceRules.gstMakingPercent,
        applyAlternative18Gst: priceRules.isAlternative18Gst,
      },
      [{ id: 'hallmark', name: 'BIS Hallmark & HUID', amount: 45 }]
    );
  };

  const getProductBySlug = (slug: string) => {
    return products.find((p) => p.slug === slug);
  };

  // Cart operations
  const addToCart = (product: CatalogProduct, variantSize?: string, qty: number = 1) => {
    const ratePerGram = goldRates[product.karat];
    const breakdown = computeProductPrice(product);
    const lockedUntil = Date.now() + PRICE_LOCK_DURATION_MS;

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (i) => i.product.id === product.id && i.variantSize === variantSize
      );

      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx].qty += qty;
        // Refresh lock on update
        updated[existingIdx].lockedUntil = lockedUntil;
        return updated;
      }

      return [
        ...prev,
        {
          id: `line-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          product,
          variantSize: variantSize || product.variants[0]?.size || 'Standard',
          qty,
          lockedRatePerGram: ratePerGram,
          lockedBreakdown: breakdown,
          lockedUntil,
        },
      ];
    });

    showToast(`Added "${product.title}" to cart with 15-minute price lock!`);
  };

  const removeFromCart = (cartLineId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartLineId));
    showToast('Item removed from cart.');
  };

  const updateCartQty = (cartLineId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(cartLineId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === cartLineId ? { ...item, qty } : item))
    );
  };

  const clearCart = () => setCart([]);

  const refreshPriceLock = (cartLineId?: string) => {
    setCart((prev) =>
      prev.map((item) => {
        if (!cartLineId || item.id === cartLineId) {
          const freshBreakdown = computeProductPrice(item.product);
          return {
            ...item,
            lockedRatePerGram: goldRates[item.product.karat],
            lockedBreakdown: freshBreakdown,
            lockedUntil: Date.now() + PRICE_LOCK_DURATION_MS,
          };
        }
        return item;
      })
    );
    showToast('Gold price lock renewed for another 15 minutes.');
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.lockedBreakdown.totalStatutory * item.qty,
    0
  );

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // Wishlist operations
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Removed from wishlist.');
        return prev.filter((id) => id !== productId);
      } else {
        showToast('Saved to wishlist!');
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  // Super Admin rate override with audit reason
  const updateGoldRate = (karat: Karat, newRate: number, reason: string) => {
    const oldRate = goldRates[karat];
    setGoldRates((prev) => ({ ...prev, [karat]: newRate }));
    setRateOverrideLog((prev) => [
      {
        karat,
        oldRate,
        newRate,
        reason,
        timestamp: new Date().toISOString(),
      },
      ...prev,
    ]);
    showToast(`Updated ${karat} gold rate to ₹${newRate.toLocaleString('en-IN')}/g (Logged to Audit)`);
  };

  const updatePriceRules = (newRules: Partial<PriceRulesState>) => {
    setPriceRules((prev) => ({ ...prev, ...newRules }));
    showToast('Updated price rules & statutory tax configuration.');
  };

  // Rooms operations
  const createRoom = (name: string, description: string = '', occasionDate?: string): UserRoom => {
    const newRoom: UserRoom = {
      id: `room-${Date.now()}`,
      name,
      description,
      theme: 'classic-gold',
      occasionDate,
      items: [],
      shareToken: `share-${Math.random().toString(36).substring(2, 10)}`,
      isPublic: true,
      createdAt: new Date().toISOString(),
    };
    setRooms((prev) => [newRoom, ...prev]);
    showToast(`Created board "${name}"!`);
    return newRoom;
  };

  const addToRoom = (roomId: string, productId: string, note?: string) => {
    setRooms((prev) =>
      prev.map((room) => {
        if (room.id === roomId) {
          const itemExists = room.items.some((i) => i.productId === productId);
          if (itemExists) return room;
          return {
            ...room,
            items: [...room.items, { productId, note, addedAt: new Date().toISOString() }],
          };
        }
        return room;
      })
    );
    showToast('Added piece to your Room!');
  };

  const removeFromRoom = (roomId: string, productId: string) => {
    setRooms((prev) =>
      prev.map((room) => {
        if (room.id === roomId) {
          return {
            ...room,
            items: room.items.filter((i) => i.productId !== productId),
          };
        }
        return room;
      })
    );
    showToast('Removed piece from Room.');
  };

  const deleteRoom = (roomId: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
    showToast('Deleted Room.');
  };

  return (
    <MarketplaceContext.Provider
      value={{
        goldRates,
        rateOverrideLog,
        updateGoldRate,
        priceRules,
        updatePriceRules,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartTotal,
        cartCount,
        refreshPriceLock,
        wishlist,
        toggleWishlist,
        isInWishlist,
        rooms,
        createRoom,
        addToRoom,
        removeFromRoom,
        deleteRoom,
        products,
        getProductBySlug,
        computeProductPrice,
        toastMessage,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[var(--ink)] text-[var(--paper)] px-5 py-3 rounded-lg shadow-xl text-sm font-medium border border-[var(--gold)]/30 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <span className="w-2 h-2 rounded-full bg-[var(--gold)] animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
}
