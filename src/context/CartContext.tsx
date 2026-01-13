'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  moq: number;
  image?: string;
};

type CartContextType = {
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  inventory: Record<string, number>;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

let socket: Socket;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [inventory, setInventory] = useState<Record<string, number>>({});

  useEffect(() => {
    const saved = localStorage.getItem('cart');
    if (saved) setItems(JSON.parse(saved));
    
    // Fetch initial inventory
    fetch('/api/inventory')
      .then(res => res.json())
      .then(data => {
        const invMap: Record<string, number> = {};
        data.forEach((item: any) => {
          const pId = typeof item.product === 'string' ? item.product : item.product?._id;
          if (pId) invMap[pId] = item.quantity;
        });
        setInventory(invMap);
      });
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    fetch('/api/socket');
    socket = io();

    socket.on('product-update', (updatedProduct: any) => {
      setItems(prev => prev.map(item => {
        if (item.productId === updatedProduct._id) {
          return {
            ...item,
            name: updatedProduct.name,
            price: updatedProduct.price,
            moq: updatedProduct.moq,
            image: updatedProduct.image
          };
        }
        return item;
      }));
    });

    socket.on('product-delete', (productId: string) => {
      setItems(prev => prev.filter(item => item.productId !== productId));
    });

    socket.on('inventory-update', (updatedInventory: any) => {
      const pId = typeof updatedInventory.product === 'string' 
        ? updatedInventory.product 
        : updatedInventory.product._id;
      setInventory(prev => ({ ...prev, [pId]: updatedInventory.quantity }));
    });

    return () => { if (socket) socket.disconnect(); };
  }, []);

  const addToCart = (newItem: CartItem) => {
    setItems(prev => {
      const existing = prev.find(i => i.productId === newItem.productId);
      const currentQty = existing ? existing.quantity : 0;
      const totalQty = currentQty + newItem.quantity;
      const stock = inventory[newItem.productId] || 0;

      if (totalQty > stock) {
        alert(`Sorry, only ${stock} units available.`);
        return prev;
      }

      if (existing) {
        return prev.map(i => 
          i.productId === newItem.productId 
            ? { ...i, quantity: totalQty }
            : i
        );
      }
      return [...prev, newItem];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    const stock = inventory[productId] || 0;
    if (quantity > stock) {
      alert(`Cannot increase quantity. Only ${stock} units in stock.`);
      return;
    }
    setItems(prev => prev.map(i => 
      i.productId === productId ? { ...i, quantity } : i
    ));
  };

  const removeFromCart = (productId: string) => {
    setItems(prev => prev.filter(i => i.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, total, inventory }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
