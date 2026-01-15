'use client';

import { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, XCircle, Truck, ShoppingBag, Calendar, DollarSign, ChevronRight } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { io, Socket } from 'socket.io-client';
import { useSession } from 'next-auth/react';
import clsx from 'clsx';

let socket: Socket;

export default function OrdersClient({ initialOrders }: { initialOrders: any[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const { data: session } = useSession();

  useEffect(() => {
    socket = io();

    socket.on('new-order', (order) => {
       if (session?.user && order.user === session.user.id) {
         setOrders(prev => [order, ...prev]);
       }
    });

    socket.on('order-status-updated', (updatedOrder) => {
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? updatedOrder : o));
    });
    
    socket.on('order-update', (updatedOrder) => {
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? { ...o, ...updatedOrder } : o));
    });
    
    socket.on('order-delete', (orderId) => {
        setOrders(prev => prev.filter(o => o._id !== orderId));
    });

    return () => { if (socket) socket.disconnect(); };
  }, [session]);

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'PENDING': return { icon: Clock, color: 'text-yellow-600 bg-yellow-50 border-yellow-100' };
      case 'CONFIRMED': return { icon: CheckCircle, color: 'text-blue-600 bg-blue-50 border-blue-100' };
      case 'SHIPPED': return { icon: Truck, color: 'text-purple-600 bg-purple-50 border-purple-100' };
      case 'DELIVERED': return { icon: CheckCircle, color: 'text-green-600 bg-green-50 border-green-100' };
      case 'CANCELLED': return { icon: XCircle, color: 'text-red-600 bg-red-50 border-red-100' };
      default: return { icon: Package, color: 'text-gray-600 bg-gray-50 border-gray-100' };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter mb-2">Order History</h1>
          <p className="text-gray-500 font-medium text-sm uppercase tracking-widest">Track your sustainable sourcing journey</p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-[40px] p-16 text-center border border-gray-100 shadow-sm flex flex-col items-center">
            <div className="bg-gray-50 p-8 rounded-full mb-6 relative group">
              <ShoppingBag size={48} className="text-gray-300 group-hover:text-primary transition-colors" />
              <div className="absolute top-0 right-0 h-4 w-4 bg-primary rounded-full animate-ping" />
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">No active orders</h3>
            <p className="text-gray-500 font-medium max-w-sm mx-auto mb-8">It looks quiet here. Start filling your pantry with fresh, farm-direct produce.</p>
            <a href="/products" className="bg-primary text-white px-8 py-4 rounded-2xl font-black text-sm shadow-xl shadow-primary/20 hover:bg-primary-dark transition-all">Start Shopping</a>
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map((order: any) => {
              const statusConfig = getStatusConfig(order.status);
              const StatusIcon = statusConfig.icon;
              
              return (
                <div key={order._id} className="bg-white shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300 rounded-[32px] border border-gray-100 overflow-hidden group">
                  {/* Header */}
                  <div className="px-8 py-6 border-b border-gray-50 bg-gray-50/30 flex flex-wrap items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center border border-gray-100 shadow-sm text-gray-400 font-black text-xs">
                        #{order._id.toString().slice(-4)}
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Placed On</p>
                        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                          <Calendar size={14} className="text-gray-400" />
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className={clsx("flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border", statusConfig.color)}>
                        <StatusIcon size={14} />
                        {order.status.replace(/_/g, ' ')}
                      </div>
                      <div className={clsx(
                        "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border",
                        order.paymentStatus === 'PAID' ? "bg-green-50 text-green-700 border-green-100" :
                        order.paymentStatus === 'PARTIAL' ? "bg-orange-50 text-orange-700 border-orange-100" :
                        "bg-red-50 text-red-700 border-red-100"
                      )}>
                        <DollarSign size={14} />
                        {order.paymentStatus || 'UNPAID'}
                      </div>
                    </div>
                  </div>
                  
                  {/* Body */}
                  <div className="p-8">
                    {/* Shipping Info */}
                    {order.shippingDetails && (
                      <div className="mb-8 p-6 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col md:flex-row gap-6">
                        <div className="flex-1">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                            <Truck size={14} /> Shipping Address
                          </p>
                          <p className="font-bold text-gray-900 text-sm leading-relaxed">{order.shippingDetails.address}</p>
                        </div>
                        <div className="flex flex-col gap-4 min-w-[200px]">
                          <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Recipient</p>
                            <p className="font-bold text-gray-900 text-sm">{order.shippingDetails.name}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Contact</p>
                            <p className="font-bold text-gray-900 text-sm">{order.shippingDetails.contact}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-6">
                      {order.items.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between group/item">
                          <div className="flex items-center gap-6">
                            <div className="h-16 w-16 bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 flex-shrink-0 relative">
                              {item.product?.image ? (
                                <img src={item.product.image} alt={item.name} className="h-full w-full object-cover group-hover/item:scale-110 transition-transform duration-500" />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center text-gray-300">
                                  <Package size={20} />
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-lg mb-1 group-hover/item:text-primary transition-colors">
                                {item.name || item.product?.name || 'Product unavailable'}
                              </p>
                              <div className="flex items-center gap-3 text-xs font-medium text-gray-500">
                                <span className="bg-gray-100 px-2 py-0.5 rounded text-gray-600">Qty: {item.quantity}</span>
                                <span>&times;</span>
                                <span>{formatCurrency(item.price)}</span>
                              </div>
                            </div>
                          </div>
                          <p className="font-black text-gray-900">{formatCurrency(item.price * item.quantity)}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 pt-8 border-t border-gray-50 flex justify-between items-end">
                      <p className="text-xs font-bold text-gray-400 max-w-[200px]">
                        Order ID: <span className="font-mono text-gray-600 select-all">{order._id}</span>
                      </p>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Amount</p>
                        <p className="text-3xl font-black text-primary-dark tracking-tighter">{formatCurrency(order.totalAmount)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
