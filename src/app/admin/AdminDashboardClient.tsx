'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { 
  Plus, Minus, AlertTriangle, Package, Users, ShoppingBag, 
  BarChart3, Settings, Trash2, Edit2, Save, X, Menu, Search, ChevronDown, CheckCircle2,
  LayoutDashboard
} from 'lucide-react';
import clsx from 'clsx';
import { formatCurrency } from '@/lib/format';
import Link from 'next/link';

let socket: Socket;

const ORDER_STATUSES = [
  'PENDING', 'CONFIRMED', 'PROCESSING', 'ORDER_FILLED', 'READY_FOR_PICKUP', 'SHIPPED', 'DELIVERED', 'CANCELLED'
];

type Product = {
  _id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  moq: number;
  description: string;
  image?: string;
};

export default function AdminDashboardClient() {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState('orders');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    fetch('/api/socket');
    socket = io();
    socket.on('new-order', (order) => {
      setOrders(prev => [order, ...prev]);
    });
    return () => { if (socket) socket.disconnect(); };
  }, []);

  const fetchData = async () => {
    const [ordersRes, productsRes, invRes] = await Promise.all([
      fetch('/api/orders'),
      fetch('/api/products'),
      fetch('/api/inventory')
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

  const TabButton = ({ id, label, icon: Icon }: any) => (
    <button
      onClick={() => { setActiveTab(id); setIsSidebarOpen(false); }}
      className={clsx(
        "w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-all duration-200",
        activeTab === id 
          ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]" 
          : "text-gray-500 hover:bg-gray-50 hover:text-primary"
      )}
    >
      <Icon size={20} />
      {label}
    </button>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      <aside className={clsx(
        "fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200 transition-transform duration-300 transform md:translate-x-0 md:static md:inset-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="p-8 flex items-center justify-between">
            <Link href="/" className="font-black text-2xl tracking-tight text-primary-dark">
              Farm<span className="text-secondary">Admin</span>
            </Link>
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>
          <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 mb-2">Management</div>
            <TabButton id="orders" label="Live Orders" icon={ShoppingBag} />
            <TabButton id="inventory" label="Inventory" icon={BarChart3} />
            <TabButton id="products" label="Products" icon={Package} />
            <Link href="/" className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-500 hover:text-primary rounded-xl transition-all">
               <LayoutDashboard size={20} />
               Public Site
            </Link>
          </nav>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-4 md:px-8 z-20 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-gray-500 md:hidden hover:bg-gray-100 rounded-lg">
              <Menu size={24} />
            </button>
            <h1 className="text-xl md:text-2xl font-black text-gray-900 capitalize tracking-tight">
              {activeTab.replace('-', ' ')}
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full border border-green-100">
             <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
             <span className="text-[10px] font-black uppercase tracking-wider">Live System</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-7xl mx-auto space-y-8">
            {activeTab === 'orders' && <OrdersTab orders={orders} onUpdateStatus={handleUpdateOrderStatus} onDelete={handleDeleteOrder} />}
            {activeTab === 'inventory' && <InventoryTab products={products} inventory={inventory} onUpdateStock={handleUpdateStock} />}
            {activeTab === 'products' && <ProductsTab products={products} onRefresh={fetchData} onDelete={handleDeleteProduct} />}
          </div>
        </main>

        {isSidebarOpen && (
          <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 md:hidden" onClick={() => setIsSidebarOpen(false)}></div>
        )}
      </div>
    </div>
  );
}

function CustomSelect({ value, options, onChange, className }: { value: string, options: string[] | {label: string, value: string}[], onChange: (val: string) => void, className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: 'fixed',
        top: rect.bottom + 8,
        left: rect.left,
        width: rect.width,
        zIndex: 9999,
      });
    }
  }, [isOpen]);

  const normalizedOptions = options.map(opt => typeof opt === 'string' ? { label: opt.replace(/_/g, ' '), value: opt } : opt);
  const currentOption = normalizedOptions.find(o => o.value === value) || normalizedOptions[0];

  return (
    <div className={clsx("relative", className)} ref={containerRef}>
      <button 
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-tight shadow-sm hover:border-primary transition-all text-left"
      >
        <span className="truncate">{currentOption?.label}</span>
        <ChevronDown size={14} className={clsx("transition-transform duration-200 ml-2 shrink-0", isOpen && "rotate-180")} />
      </button>
      
      {isOpen && (
        <div 
          style={dropdownStyle}
          className="bg-white border border-gray-100 rounded-2xl shadow-2xl overflow-hidden py-2 animate-in fade-in slide-in-from-top-2 duration-200 max-h-60 overflow-y-auto"
        >
          {normalizedOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setIsOpen(false); }}
              className={clsx(
                "w-full text-left px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-colors",
                value === opt.value ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Stepper({ value, unit, onChange }: { value: number, unit: string, onChange: (val: number) => void }) {
  return (
    <div className="inline-flex items-center bg-gray-100 rounded-2xl p-1 shadow-inner border border-gray-200 shrink-0">
      <button 
        type="button"
        onClick={() => onChange(value - 1)}
        className="p-1.5 text-gray-500 hover:text-primary hover:bg-white rounded-lg transition-all active:scale-90"
      >
        <Minus size={14} />
      </button>
      <div className="flex flex-col items-center px-1 min-w-[50px]">
        <input 
          type="number" 
          className="w-full bg-transparent text-center font-black text-xs outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        />
        <span className="text-[7px] font-black uppercase text-gray-400 -mt-0.5">{unit}</span>
      </div>
      <button 
        type="button"
        onClick={() => onChange(value + 1)}
        className="p-1.5 text-gray-500 hover:text-primary hover:bg-white rounded-lg transition-all active:scale-90"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}

function OrdersTab({ orders, onUpdateStatus, onDelete }: any) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {orders.map((order: any) => (
          <div key={order._id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4">
            <div className="flex justify-between items-start">
              <p className="font-mono text-xs font-bold text-gray-400">#{order._id.slice(-6)}</p>
              <button onClick={() => onDelete(order._id)} className="text-red-400 p-2 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black uppercase tracking-tighter bg-gray-50 px-3 py-1 rounded-full">{order.status.replace(/_/g, ' ')}</span>
              <p className="text-lg font-black text-primary-dark">{formatCurrency(order.totalAmount)}</p>
            </div>
            <div className="pt-4 border-t border-gray-50">
               <CustomSelect value={order.status} options={ORDER_STATUSES} onChange={(val) => onUpdateStatus(order._id, val)} />
            </div>
          </div>
        ))}
      </div>

      <div className="hidden lg:block bg-white rounded-[32px] shadow-sm border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b">
            <tr><th className="px-8 py-5">Order ID</th><th className="px-8 py-5">Status</th><th className="px-8 py-5 text-center">Total</th><th className="px-8 py-5 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.map((order: any) => (
              <tr key={order._id} className="hover:bg-gray-50/30 transition-colors">
                <td className="px-8 py-5 font-mono text-sm font-bold text-gray-600">#{order._id.slice(-6)}</td>
                <td className="px-8 py-5">
                  <span className="text-[10px] font-black uppercase px-4 py-1.5 bg-gray-100 rounded-full">{order.status.replace(/_/g, ' ')}</span>
                </td>
                <td className="px-8 py-5 font-black text-center text-primary-dark">{formatCurrency(order.totalAmount)}</td>
                <td className="px-8 py-5 text-right">
                   <div className="flex items-center justify-end gap-3">
                      <CustomSelect value={order.status} options={ORDER_STATUSES} onChange={(val) => onUpdateStatus(order._id, val)} className="w-48" />
                      <button onClick={() => onDelete(order._id)} className="p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl"><Trash2 size={18}/></button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InventoryTab({ products, inventory, onUpdateStock }: any) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((p: any) => (
        <div key={p._id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 hover:shadow-xl transition-all">
          <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-primary/5 text-primary rounded-2xl"><BarChart3 size={24} /></div>
             {(inventory[p._id] || 0) < 5 && <span className="text-[10px] font-black text-red-600 bg-red-50 px-2 py-1 rounded-full uppercase tracking-wider">Low Stock</span>}
          </div>
          <h3 className="text-lg font-black text-gray-900 mb-1 truncate">{p.name}</h3>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-6">{p.category}</p>
          <div className="flex flex-col gap-4 bg-gray-50 rounded-3xl p-4">
             <div className="flex flex-col items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-[10px] font-black text-gray-400 uppercase">Current Stock</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-black truncate max-w-[100px]">{inventory[p._id] || 0}</span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">{p.unit}</span>
                </div>
             </div>
             <div className="flex justify-center">
                <Stepper value={inventory[p._id] || 0} unit={p.unit} onChange={(val) => onUpdateStock(p._id, val)} />
             </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductsTab({ products, onRefresh, onDelete }: any) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <p className="text-sm font-bold text-gray-400">{products.length} Products Cataloged</p>
         <button onClick={() => { setEditing(null); setIsFormOpen(true); }} className="bg-primary text-white px-6 py-3 rounded-2xl font-black text-sm hover:shadow-xl hover:shadow-primary/20 transition-all flex items-center gap-2"><Plus size={20}/> New Product</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {products.map((p: any) => (
          <div key={p._id} className="bg-white rounded-[32px] border border-gray-100 overflow-hidden group hover:shadow-xl transition-all duration-300">
             <div className="h-48 bg-gray-50 relative overflow-hidden">
                {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /> : <div className="w-full h-full flex items-center justify-center text-gray-200"><Package size={64} /></div>}
                <div className="absolute top-4 right-4 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
                   <button onClick={() => { setEditing(p); setIsFormOpen(true); }} className="p-3 bg-white/90 backdrop-blur shadow-xl rounded-2xl text-blue-600 hover:text-white hover:bg-blue-600 transition-all"><Edit2 size={18}/></button>
                   <button onClick={() => onDelete(p._id)} className="p-3 bg-white/90 backdrop-blur shadow-xl rounded-2xl text-red-600 hover:text-white hover:bg-red-600 transition-all"><Trash2 size={18}/></button>
                </div>
             </div>
             <div className="p-6">
                <h3 className="font-black text-lg text-gray-900 mb-1 truncate">{p.name}</h3>
                <p className="text-2xl font-black text-primary-dark mb-4">{formatCurrency(p.price)} <span className="text-xs font-bold text-gray-400">/ {p.unit}</span></p>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400"><span className="bg-gray-50 px-2 py-1 rounded-md">{p.category}</span><span className="bg-gray-50 px-2 py-1 rounded-md">MOQ: {p.moq}</span></div>
             </div>
          </div>
        ))}
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-2xl p-8 md:p-12 shadow-2xl relative animate-in fade-in zoom-in duration-300 max-h-[95vh] overflow-y-auto">
            <button onClick={() => setIsFormOpen(false)} className="absolute top-8 right-8 text-gray-400 hover:text-gray-900 bg-gray-50 p-2 rounded-full"><X size={24}/></button>
            <h3 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">{editing ? 'Refine Product' : 'Fresh Addition'}</h3>
            <ProductForm product={editing} onClose={() => setIsFormOpen(false)} onSuccess={() => { setIsFormOpen(false); onRefresh(); }} />
          </div>
        </div>
      )}
    </div>
  );
}

function ProductForm({ product, onClose, onSuccess }: any) {
  const [data, setData] = useState({
    name: product?.name || '',
    category: product?.category || 'poultry',
    price: product?.price || '',
    unit: product?.unit || 'kg',
    moq: product?.moq || '1',
    description: product?.description || '',
    image: product?.image || ''
  });

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const res = await fetch(product ? `/api/products/${product._id}` : '/api/products', {
      method: product ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, price: parseFloat(data.price), moq: parseInt(data.moq) })
    });
    if (res.ok) onSuccess();
    else alert('Processing error.');
  };

  const labelClass = "text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1";
  
  const categories = [
    { label: 'Poultry', value: 'poultry' },
    { label: 'Goat', value: 'goat' },
    { label: 'Cow', value: 'cow' }
  ];

  const units = [
    { label: 'Kilogram (kg)', value: 'kg' },
    { label: 'Dozen', value: 'dozen' },
    { label: 'Piece', value: 'piece' },
    { label: 'Head', value: 'head' },
    { label: 'Animal', value: 'animal' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className={labelClass}>Product Identity</label>
        <input 
          type="text" 
          className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
          value={data.name} 
          onChange={e=>setData({...data, name: e.target.value})} 
          required 
        />
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}>Category</label>
          <CustomSelect 
            value={data.category} 
            options={categories} 
            onChange={(val) => setData({...data, category: val})} 
          />
        </div>
        <div>
          <label className={labelClass}>Unit</label>
          <CustomSelect 
            value={data.unit} 
            options={units} 
            onChange={(val) => setData({...data, unit: val})} 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}>Price (PKR)</label>
          <input 
            type="number" 
            className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
            value={data.price} 
            onChange={e=>setData({...data, price: e.target.value})} 
            required 
          />
        </div>
        <div>
          <label className={labelClass}>MOQ</label>
          <input 
            type="number" 
            className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
            value={data.moq} 
            onChange={e=>setData({...data, moq: e.target.value})} 
            required 
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea 
          className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
          rows={2} 
          value={data.description} 
          onChange={e=>setData({...data, description: e.target.value})} 
        />
      </div>

      <div>
        <label className={labelClass}>Image URL</label>
        <input 
          type="text" 
          className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
          value={data.image} 
          onChange={e=>setData({...data, image: e.target.value})} 
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button type="button" onClick={onClose} className="flex-1 bg-gray-50 text-gray-500 py-4 rounded-3xl font-black text-sm">Cancel</button>
        <button type="submit" className="flex-[2] bg-primary text-white py-4 rounded-3xl font-black text-sm shadow-xl shadow-primary/30">Confirm {product ? 'Update' : 'Addition'}</button>
      </div>
    </form>
  );
}