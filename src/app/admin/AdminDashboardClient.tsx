'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Plus, AlertTriangle, Package, Users } from 'lucide-react';

let socket: Socket;

export default function AdminDashboardClient() {
  const [orders, setOrders] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('orders');

  useEffect(() => {
    // Initialize Socket
    fetch('/api/socket'); // Ensure socket server is ready? 
    // Actually, server.ts handles it. We just connect.
    
    socket = io();

    socket.on('connect', () => {
      console.log('Connected to socket', socket.id);
    });

    socket.on('new-order', (order) => {
      console.log('New Order!', order);
      setOrders(prev => [order, ...prev]);
      alert('New Order Received!');
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, []);

  useEffect(() => {
    // Fetch initial data
    const fetchData = async () => {
      const ordersRes = await fetch('/api/orders'); // Admin sees all
      const invRes = await fetch('/api/inventory');
      
      if (ordersRes.ok) setOrders(await ordersRes.json());
      if (invRes.ok) setInventory(await invRes.json());
    };
    fetchData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      <div className="flex space-x-4 mb-8">
        <button 
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2 rounded-md ${activeTab === 'orders' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
        >
          Orders
        </button>
        <button 
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-md ${activeTab === 'inventory' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
        >
          Inventory
        </button>
        <button 
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2 rounded-md ${activeTab === 'products' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
        >
          Create Product
        </button>
      </div>

      {activeTab === 'orders' && (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Orders</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">Live updates enabled.</p>
          </div>
          <ul className="divide-y divide-gray-200">
            {orders.map((order) => (
              <li key={order._id} className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-600 truncate">Order #{order._id.slice(-6)}</p>
                    <p className="text-sm text-gray-500">Status: {order.status}</p>
                    <p className="text-sm text-gray-500">Total: ${order.totalAmount}</p>
                  </div>
                  <div className="text-right text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
           <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Inventory Levels</h3>
           <div className="grid grid-cols-1 gap-4">
             {inventory.map((inv) => (
               <div key={inv._id} className="flex justify-between items-center border-b pb-2">
                 <div>
                   <p className="font-bold">{inv.product?.name || 'Unknown Product'}</p>
                   <p className="text-sm text-gray-500">Threshold: {inv.lowStockThreshold}</p>
                 </div>
                 <div className="text-right">
                   <p className={`font-bold ${inv.quantity < inv.lowStockThreshold ? 'text-red-600' : 'text-green-600'}`}>
                     {inv.quantity} {inv.product?.unit}
                   </p>
                   {inv.quantity < inv.lowStockThreshold && (
                     <span className="text-xs text-red-500 flex items-center">
                       <AlertTriangle size={12} className="mr-1" /> Low Stock
                     </span>
                   )}
                 </div>
               </div>
             ))}
           </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6">
          <CreateProductForm />
        </div>
      )}
    </div>
  );
}

function CreateProductForm() {
  const [formData, setFormData] = useState({
    name: '',
    category: 'poultry',
    price: '',
    unit: 'kg',
    moq: '1',
    description: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        price: parseFloat(formData.price),
        moq: parseInt(formData.moq)
      })
    });
    
    if (res.ok) {
      alert('Product created!');
      setFormData({ name: '', category: 'poultry', price: '', unit: 'kg', moq: '1', description: '' });
    } else {
      alert('Error creating product');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <h3 className="text-lg font-medium">Add New Product</h3>
      <div>
        <label className="block text-sm font-medium text-gray-700">Name</label>
        <input 
          type="text" required 
          value={formData.name}
          onChange={e => setFormData({...formData, name: e.target.value})}
          className="mt-1 block w-full rounded-md border border-gray-300 p-2" 
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Category</label>
        <select
           value={formData.category}
           onChange={e => setFormData({...formData, category: e.target.value})}
           className="mt-1 block w-full rounded-md border border-gray-300 p-2"
        >
          <option value="poultry">Poultry</option>
          <option value="goat">Goat</option>
          <option value="cow">Cow</option>
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Price</label>
          <input 
            type="number" required min="0" step="0.01"
            value={formData.price}
            onChange={e => setFormData({...formData, price: e.target.value})}
            className="mt-1 block w-full rounded-md border border-gray-300 p-2" 
          />
        </div>
        <div>
           <label className="block text-sm font-medium text-gray-700">Unit</label>
           <input 
            type="text" required 
            value={formData.unit}
            onChange={e => setFormData({...formData, unit: e.target.value})}
            className="mt-1 block w-full rounded-md border border-gray-300 p-2" 
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">MOQ</label>
        <input 
          type="number" required min="1"
          value={formData.moq}
          onChange={e => setFormData({...formData, moq: e.target.value})}
          className="mt-1 block w-full rounded-md border border-gray-300 p-2" 
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea 
          value={formData.description}
          onChange={e => setFormData({...formData, description: e.target.value})}
          className="mt-1 block w-full rounded-md border border-gray-300 p-2" 
        />
      </div>
      <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700">
        Create Product
      </button>
    </form>
  );
}
