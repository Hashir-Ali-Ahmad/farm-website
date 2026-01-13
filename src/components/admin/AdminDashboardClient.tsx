'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Product } from '@/types';
import Sidebar from './Sidebar';
import Header from './Header';
import OrdersTab from './OrdersTab';
import InventoryTab from './InventoryTab';
import ProductsTab from './ProductsTab';
import MessagesTab from './MessagesTab';
import UsersTab from './UsersTab';
import FinanceTab from './FinanceTab';

let socket: Socket;

export default function AdminDashboardClient() {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [messages, setMessages] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('orders');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // fetch('/api/socket'); // Removed: Route does not exist and server.ts initializes socket
    socket = io();
    
    // Orders
    socket.on('new-order', (order) => {
      setOrders(prev => [order, ...prev]);
    });
    socket.on('order-status-updated', (updatedOrder) => {
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? updatedOrder : o));
    });
    // Handle general order updates (e.g. payment status)
    socket.on('order-update', (updatedOrder) => {
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? { ...o, ...updatedOrder } : o));
    });
    socket.on('order-delete', (orderId) => {
      setOrders(prev => prev.filter(o => o._id !== orderId));
    });

    // Messages
    socket.on('new-message', (message) => {
      setMessages(prev => [message, ...prev]);
    });

    // Inventory
    socket.on('inventory-update', (updatedInventory) => {
      const pId = typeof updatedInventory.product === 'string' 
        ? updatedInventory.product 
        : updatedInventory.product._id;
      setInventory(prev => ({ ...prev, [pId]: updatedInventory.quantity }));
    });

    // Products
    socket.on('product-update', (product) => {
      setProducts(prev => {
        const index = prev.findIndex(p => p._id === product._id);
        if (index > -1) {
          const newProducts = [...prev];
          newProducts[index] = product;
          return newProducts;
        }
        return [product, ...prev];
      });
    });
    socket.on('product-delete', (productId) => {
      setProducts(prev => prev.filter(p => p._id !== productId));
    });

    // Users
    socket.on('user-update', (updatedUser) => {
      setUsers(prev => {
        const index = prev.findIndex(u => u._id === updatedUser._id);
        if (index > -1) {
          const newUsers = [...prev];
          newUsers[index] = updatedUser;
          return newUsers;
        }
        return [updatedUser, ...prev];
      });
    });
    socket.on('user-delete', (userId) => {
      setUsers(prev => prev.filter(u => u._id !== userId));
    });

    return () => { if (socket) socket.disconnect(); };
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    const [ordersRes, productsRes, invRes, msgsRes, usersRes] = await Promise.all([
      fetch('/api/orders'),
      fetch('/api/products'),
      fetch('/api/inventory'),
      fetch('/api/inquiries'),
      fetch('/api/users')
    ]);
    if (ordersRes.ok) setOrders(await ordersRes.json());
    if (productsRes.ok) setProducts(await productsRes.json());
    if (invRes.ok) {
      const invData = await invRes.json();
      const invMap: Record<string, number> = {};
      invData.forEach((item: any) => {
        const pId = typeof item.product === 'string' ? item.product : item.product?._id;
        if (pId) invMap[pId] = item.quantity;
      });
      setInventory(invMap);
    }
    if (msgsRes.ok) setMessages(await msgsRes.json());
    if (usersRes.ok) setUsers(await usersRes.json());
    setIsLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) {
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Permanently delete this order?')) return;
    const res = await fetch(`/api/orders/${orderId}`, { method: 'DELETE' });
    if (res.ok) {
      setOrders(prev => prev.filter(o => o._id !== orderId));
    }
  };

  const handleUpdateStock = async (productId: string, newQuantity: number) => {
    if (newQuantity < 0) return;
    const res = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity: newQuantity })
    });
    if (res.ok) {
      setInventory(prev => ({ ...prev, [productId]: newQuantity }));
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Delete product and stock data?')) return;
    const res = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
    if (res.ok) {
      setProducts(prev => prev.filter(p => p._id !== productId));
      fetchData();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header 
          activeTab={activeTab} 
          onMenuClick={() => setIsSidebarOpen(true)} 
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth [scrollbar-gutter:stable]">
          <div className="max-w-7xl mx-auto space-y-8">
            {activeTab === 'orders' && (
              <OrdersTab 
                orders={orders} 
                isLoading={isLoading}
                onUpdateStatus={handleUpdateOrderStatus} 
                onDelete={handleDeleteOrder} 
                onRefresh={fetchData}
              />
            )}
            {activeTab === 'inventory' && (
              <InventoryTab 
                products={products} 
                inventory={inventory} 
                onUpdateStock={handleUpdateStock} 
              />
            )}
            {activeTab === 'finance' && (
              <FinanceTab />
            )}
            {activeTab === 'products' && (
              <ProductsTab 
                products={products} 
                isLoading={isLoading}
                onRefresh={fetchData} 
                onDelete={handleDeleteProduct} 
              />
            )}
            {activeTab === 'messages' && (
              <MessagesTab messages={messages} />
            )}
            {activeTab === 'users' && (
              <UsersTab users={users} isLoading={isLoading} onRefresh={fetchData} />
            )}
          </div>
        </main>

        {isSidebarOpen && (
          <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 md:hidden" onClick={() => setIsSidebarOpen(false)}></div>
        )}
      </div>
    </div>
  );
}
