'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Product } from '@/types';
import { ShoppingCart, Package, MessageSquare, DollarSign, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import Sidebar from './Sidebar';
import Header from './Header';
import OrdersTab from './OrdersTab';
import InventoryTab from './InventoryTab';
import ProductsTab from './ProductsTab';
import MessagesTab from './MessagesTab';
import UsersTab from './UsersTab';
import FinanceTab from './FinanceTab';
import TasksTab from './TasksTab';

let socket: Socket;

interface QuickStat {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  bgColor: string;
}

export default function AdminDashboardClient() {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [messages, setMessages] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('orders');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const mainRef = useRef<HTMLElement>(null);

  // Scroll to top when tab changes
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo(0, 0);
    }
  }, [activeTab]);

  useEffect(() => {
    // Socket initialization
    socket = io();
    
    // Listen for real-time updates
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
      if (!updatedInventory?.product) return;
      const pId = typeof updatedInventory.product === 'string' 
        ? updatedInventory.product 
        : updatedInventory.product._id;
      if (pId) {
        setInventory(prev => ({ ...prev, [pId]: updatedInventory.quantity }));
      }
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

  // Calculate quick stats
  const totalRevenue = orders.reduce((sum, o) => sum + (o.amountPaid || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'PENDING' || o.status === 'PROCESSING').length;
  const unreadMessages = messages.length;

  const quickStats: QuickStat[] = [
    { 
      label: 'Total Orders', 
      value: orders.length, 
      icon: ShoppingCart,
      color: 'text-[#2d4a22]',
      bgColor: 'bg-[#2d4a22]/10'
    },
    { 
      label: 'Revenue', 
      value: formatCurrency(totalRevenue), 
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    { 
      label: 'Products', 
      value: products.length, 
      icon: Package,
      color: 'text-[#8c6b4f]',
      bgColor: 'bg-[#8c6b4f]/10'
    },
    { 
      label: 'Messages', 
      value: unreadMessages, 
      icon: MessageSquare,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
  ];

  return (
    <div className="flex h-screen bg-[#fdfcf8] overflow-hidden font-sans">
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

        <main 
          ref={mainRef}
          className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth [scrollbar-gutter:stable]"
        >
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Quick Stats - Only show on orders tab */}
            {activeTab === 'orders' && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in-up">
                {quickStats.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <div 
                      key={stat.label}
                      className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 group"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className={`p-3 rounded-2xl ${stat.bgColor} ${stat.color} group-hover:scale-110 transition-transform duration-300`}>
                          <Icon size={20} />
                        </div>
                        <TrendingUp size={16} className="text-green-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-2xl font-black text-gray-900 mb-1">{stat.value}</p>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                    </div>
                  );
                })}
              </div>
            )}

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
            {activeTab === 'tasks' && (
              <TasksTab />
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
