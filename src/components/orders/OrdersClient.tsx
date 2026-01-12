'use client';

import { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { io, Socket } from 'socket.io-client';
import { useSession } from 'next-auth/react';

let socket: Socket;

export default function OrdersClient({ initialOrders }: { initialOrders: any[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const { data: session } = useSession();

  useEffect(() => {
    fetch('/api/socket');
    socket = io();

    socket.on('new-order', (order) => {
       // Only add if it belongs to current user
       if (session?.user && order.user === session.user.id) {
         setOrders(prev => [order, ...prev]);
       }
    });

    socket.on('order-status-updated', (updatedOrder) => {
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? updatedOrder : o));
    });
    
    // Also listen for order-delete if admin deletes an order
    socket.on('order-delete', (orderId) => {
        setOrders(prev => prev.filter(o => o._id !== orderId));
    });

    return () => { if (socket) socket.disconnect(); };
  }, [session]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <Clock size={16} />;
      case 'CONFIRMED': return <CheckCircle size={16} />;
      case 'SHIPPED': return <Truck size={16} />;
      case 'CANCELLED': return <XCircle size={16} />;
      default: return <Package size={16} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'CONFIRMED': return 'bg-green-100 text-green-800 border-green-200';
      case 'SHIPPED': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'CANCELLED': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">My Orders</h1>
        <p className="text-gray-500 mb-8">Track your past purchases and current status.</p>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
            <div className="mx-auto h-12 w-12 text-gray-400 mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Package size={24} />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No orders</h3>
            <p className="mt-1 text-sm text-gray-500">You haven't placed any orders yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order: any) => (
              <div key={order._id} className="bg-white shadow-sm rounded-2xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-gray-500 uppercase tracking-wide font-bold">Order ID</span>
                    <p className="text-sm font-mono font-medium text-gray-900">#{order._id.toString().slice(-6)}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 uppercase tracking-wide font-bold">Date</span>
                    <p className="text-sm text-gray-900">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 uppercase tracking-wide font-bold">Total</span>
                    <p className="text-sm font-bold text-gray-900">{formatCurrency(order.totalAmount)}</p>
                  </div>
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)}
                    {order.status.replace(/_/g, ' ')}
                  </div>
                </div>
                
                <div className="px-6 py-4">
                  <ul className="divide-y divide-gray-100">
                    {order.items.map((item: any, idx: number) => (
                      <li key={idx} className="py-3 flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                             <Package size={16} />
                          </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-gray-900">
                              {item.name || item.product?.name || 'Product unavailable'}
                            </p>
                            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <div className="text-sm font-medium text-gray-900">
                          {formatCurrency(item.price)}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
