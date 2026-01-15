'use client';

import { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, XCircle, Truck, ShoppingBag, Calendar, DollarSign, ChevronDown, ChevronUp, Leaf, Sparkles, Eye } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { io, Socket } from 'socket.io-client';
import { useSession } from 'next-auth/react';
import clsx from 'clsx';
import Link from 'next/link';

let socket: Socket;

export default function OrdersClient({ initialOrders }: { initialOrders: any[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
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
      case 'PENDING': return { icon: Clock, color: 'text-[#8c6b4f] bg-[#8c6b4f]/10 border-[#8c6b4f]/20', barColor: 'bg-[#8c6b4f]' };
      case 'CONFIRMED': return { icon: CheckCircle, color: 'text-blue-600 bg-blue-50 border-blue-100', barColor: 'bg-blue-500' };
      case 'PROCESSING': return { icon: Package, color: 'text-purple-600 bg-purple-50 border-purple-100', barColor: 'bg-purple-500' };
      case 'READY_FOR_PICKUP': return { icon: Package, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', barColor: 'bg-indigo-500' };
      case 'SHIPPED': return { icon: Truck, color: 'text-cyan-600 bg-cyan-50 border-cyan-100', barColor: 'bg-cyan-500' };
      case 'DELIVERED': return { icon: CheckCircle, color: 'text-[#2d4a22] bg-[#2d4a22]/10 border-[#2d4a22]/20', barColor: 'bg-[#2d4a22]' };
      case 'CANCELLED': return { icon: XCircle, color: 'text-red-600 bg-red-50 border-red-100', barColor: 'bg-red-500' };
      default: return { icon: Package, color: 'text-gray-600 bg-gray-50 border-gray-100', barColor: 'bg-gray-400' };
    }
  };

  const getPaymentConfig = (status: string) => {
    switch (status) {
      case 'PAID': return 'text-[#2d4a22] bg-[#2d4a22]/10 border-[#2d4a22]/20';
      case 'PARTIAL': return 'text-[#8c6b4f] bg-[#8c6b4f]/10 border-[#8c6b4f]/20';
      default: return 'text-red-600 bg-red-50 border-red-100';
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfcf8]">
      {/* Hero Section */}
      <section className="relative pt-28 sm:pt-32 pb-24 sm:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#2d4a22] via-[#1b3115] to-[#2d4a22]" />
        <div className="absolute inset-0 opacity-20 gradient-mesh" />
        
        {/* Floating Elements - hidden on small screens */}
        <div className="hidden sm:block absolute top-1/3 left-[8%] animate-float opacity-10">
          <Package size={60} className="text-white" />
        </div>
        <div className="hidden sm:block absolute bottom-1/4 right-[12%] animate-float-delayed opacity-10">
          <Truck size={50} className="text-white" />
        </div>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-4 sm:mb-6 border border-white/10">
              <Leaf size={14} />
              Track Your Orders
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight mb-3 sm:mb-4">
              Order <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a68466] via-[#e8e6d9] to-[#a68466]">History</span>
            </h1>
            <p className="text-base sm:text-lg text-white/70 font-medium max-w-xl mx-auto">
              Track your sustainable sourcing journey
            </p>
          </div>
        </div>

        {/* Bottom Wave - with proper sizing */}
        <div className="absolute -bottom-px left-0 right-0">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-12 sm:h-16 lg:h-20">
            <path d="M0 80L60 70C120 60 240 40 360 30C480 20 600 20 720 25C840 30 960 40 1080 45C1200 50 1320 50 1380 50L1440 50V80H0Z" fill="#fdfcf8"/>
          </svg>
        </div>
      </section>

      {/* Orders Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="max-w-5xl mx-auto">
          {orders.length === 0 ? (
            <div className="bg-white rounded-[40px] p-16 text-center border border-gray-100 shadow-sm flex flex-col items-center">
              <div className="bg-[#2d4a22]/10 p-8 rounded-full mb-6 relative">
                <ShoppingBag size={48} className="text-[#2d4a22]" />
                <div className="absolute top-0 right-0 h-4 w-4 bg-[#8c6b4f] rounded-full animate-ping" />
              </div>
              <h3 className="text-2xl font-black text-[#1b3115] mb-2">No active orders</h3>
              <p className="text-[#8c6b4f] font-medium max-w-sm mx-auto mb-8">
                It looks quiet here. Start filling your pantry with fresh, farm-direct produce.
              </p>
              <Link 
                href="/products" 
                className="bg-[#2d4a22] text-white px-8 py-4 rounded-2xl font-black text-sm shadow-xl shadow-[#2d4a22]/20 hover:bg-[#1b3115] transition-all"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order: any) => {
                const statusConfig = getStatusConfig(order.status);
                const StatusIcon = statusConfig.icon;
                const isExpanded = expandedOrder === order._id;
                
                return (
                  <div 
                    key={order._id} 
                    className="bg-white shadow-sm hover:shadow-xl transition-all duration-300 rounded-[32px] border border-gray-100 overflow-hidden group"
                  >
                    {/* Status Bar */}
                    <div className={clsx("h-1", statusConfig.barColor)} />

                    {/* Header */}
                    <div 
                      className="px-6 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4 cursor-pointer"
                      onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 bg-[#fdfcf8] rounded-2xl flex items-center justify-center border border-gray-100 text-[#8c6b4f] font-mono font-bold text-xs">
                          #{order._id.toString().slice(-4)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 text-sm font-bold text-[#1b3115]">
                            <Calendar size={14} className="text-[#8c6b4f]" />
                            {new Date(order.createdAt).toLocaleDateString('en-US', { 
                              month: 'short', day: 'numeric', year: 'numeric' 
                            })}
                          </div>
                          <p className="text-xs font-bold text-[#8c6b4f] mt-0.5">
                            {order.items.length} item{order.items.length > 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-wrap">
                        <div className={clsx("flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border", statusConfig.color)}>
                          <StatusIcon size={14} />
                          {order.status.replace(/_/g, ' ')}
                        </div>
                        <div className={clsx(
                          "flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border",
                          getPaymentConfig(order.paymentStatus)
                        )}>
                          <DollarSign size={14} />
                          {order.paymentStatus || 'UNPAID'}
                        </div>
                        <div className="text-right hidden sm:block">
                          <p className="text-xl font-black text-[#1b3115]">{formatCurrency(order.totalAmount)}</p>
                        </div>
                        <button className="p-2 text-[#8c6b4f] hover:bg-[#fdfcf8] rounded-xl transition-colors">
                          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                      </div>
                    </div>

                    {/* Mobile Total */}
                    <div className="sm:hidden px-6 -mt-4 pb-4">
                      <p className="text-xl font-black text-[#1b3115]">{formatCurrency(order.totalAmount)}</p>
                    </div>
                    
                    {/* Expandable Body */}
                    {isExpanded && (
                      <div className="px-6 sm:px-8 pb-8 border-t border-gray-50 pt-6 animate-in slide-in-from-top-2 duration-300">
                        {/* Shipping Info */}
                        {order.shippingDetails && (
                          <div className="mb-6 p-5 bg-[#fdfcf8] rounded-2xl border border-gray-100 flex flex-col md:flex-row gap-6">
                            <div className="flex-1">
                              <p className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest mb-2 flex items-center gap-2">
                                <Truck size={14} /> Shipping Address
                              </p>
                              <p className="font-bold text-[#1b3115] text-sm leading-relaxed">{order.shippingDetails.address}</p>
                            </div>
                            <div className="flex flex-col gap-4 min-w-[200px]">
                              <div>
                                <p className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest mb-1">Recipient</p>
                                <p className="font-bold text-[#1b3115] text-sm">{order.shippingDetails.name}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest mb-1">Contact</p>
                                <p className="font-bold text-[#1b3115] text-sm">{order.shippingDetails.contact}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-4">
                          {order.items.map((item: any, idx: number) => (
                            <div key={idx} className="flex items-center justify-between group/item bg-white border border-gray-100 rounded-2xl p-4 hover:border-[#2d4a22]/20 transition-colors">
                              <div className="flex items-center gap-4">
                                <div className="h-14 w-14 bg-[#fdfcf8] rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                                  {item.product?.image ? (
                                    <img src={item.product.image} alt={item.name} className="h-full w-full object-cover" />
                                  ) : (
                                    <div className="h-full w-full flex items-center justify-center text-gray-300">
                                      <Package size={20} />
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <p className="font-bold text-[#1b3115] mb-0.5">
                                    {item.name || item.product?.name || 'Product unavailable'}
                                  </p>
                                  <div className="flex items-center gap-3 text-xs font-medium text-[#8c6b4f]">
                                    <span className="bg-[#fdfcf8] px-2 py-0.5 rounded border border-gray-100">Qty: {item.quantity}</span>
                                    <span>×</span>
                                    <span>{formatCurrency(item.price)}</span>
                                  </div>
                                </div>
                              </div>
                              <p className="font-black text-[#1b3115]">{formatCurrency(item.price * item.quantity)}</p>
                            </div>
                          ))}
                        </div>

                        <div className="mt-6 pt-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                          <div className="flex flex-col sm:flex-row gap-3">
                            <Link 
                              href={`/track/${order._id}`}
                              className="inline-flex items-center gap-2 bg-[#2d4a22] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#1b3115] transition-all shadow-lg shadow-[#2d4a22]/20"
                            >
                              <Eye size={16} /> Track Order
                            </Link>
                            <p className="text-xs font-bold text-[#8c6b4f] flex items-center">
                              ID: <span className="font-mono text-gray-500 ml-1 select-all">{order._id.slice(-8)}</span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest mb-1">Total</p>
                            <p className="text-2xl font-black text-[#1b3115]">{formatCurrency(order.totalAmount)}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
