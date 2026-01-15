'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { io, Socket } from 'socket.io-client';
import { Package, Clock, CheckCircle, XCircle, Truck, MapPin, Phone, User, Calendar, ArrowLeft, Loader2, AlertCircle, Leaf, ShoppingBag, Box, ClipboardCheck } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import Link from 'next/link';
import clsx from 'clsx';

let socket: Socket;

interface StatusHistory {
  status: string;
  timestamp: string;
  note?: string;
}

interface Order {
  _id: string;
  status: string;
  statusHistory: StatusHistory[];
  items: any[];
  itemCount?: number;
  totalAmount?: number;
  estimatedDelivery?: string;
  shippingDetails?: {
    name: string;
    contact?: string;
    address?: string;
  };
  createdAt: string;
}

const statusSteps = [
  { key: 'PENDING', label: 'Order Placed', icon: ShoppingBag },
  { key: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle },
  { key: 'PROCESSING', label: 'Processing', icon: Box },
  { key: 'READY_FOR_PICKUP', label: 'Ready', icon: ClipboardCheck },
  { key: 'SHIPPED', label: 'Shipped', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: Package },
];

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
  'PENDING': { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
  'CONFIRMED': { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  'PROCESSING': { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
  'ORDER_FILLED': { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200' },
  'READY_FOR_PICKUP': { bg: 'bg-cyan-50', text: 'text-cyan-600', border: 'border-cyan-200' },
  'SHIPPED': { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200' },
  'DELIVERED': { bg: 'bg-[#2d4a22]/10', text: 'text-[#2d4a22]', border: 'border-[#2d4a22]/20' },
  'CANCELLED': { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
};

export default function OrderTrackingPage() {
  const params = useParams();
  const orderId = params.id as string;
  
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError('Order not found');
          } else {
            setError('Failed to load order');
          }
          return;
        }
        const data = await res.json();
        setOrder(data);
      } catch (err) {
        setError('Failed to load order');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();

    // Socket.IO for real-time updates
    socket = io();
    socket.on(`order-${orderId}-update`, (updatedOrder: Order) => {
      setOrder(updatedOrder);
    });
    socket.on('order-status-updated', (updatedOrder: Order) => {
      if (updatedOrder._id === orderId) {
        setOrder(updatedOrder);
      }
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, [orderId]);

  const getCurrentStepIndex = () => {
    if (!order) return 0;
    if (order.status === 'CANCELLED') return -1;
    if (order.status === 'ORDER_FILLED') return 3; // Map to READY_FOR_PICKUP position
    return statusSteps.findIndex(s => s.key === order.status);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fdfcf8] flex items-center justify-center">
        <div className="text-center">
          <Loader2 size={48} className="animate-spin text-[#2d4a22] mx-auto mb-4" />
          <p className="text-[#8c6b4f] font-bold">Loading order...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#fdfcf8] flex items-center justify-center p-4">
        <div className="bg-white p-12 rounded-[40px] shadow-xl text-center max-w-md w-full border border-gray-100">
          <div className="bg-red-50 p-6 rounded-full inline-flex mb-6">
            <AlertCircle size={48} className="text-red-500" />
          </div>
          <h1 className="text-2xl font-black text-[#1b3115] mb-3">Order Not Found</h1>
          <p className="text-[#8c6b4f] mb-8">We couldn't find an order with this ID. Please check and try again.</p>
          <Link href="/" className="inline-flex items-center gap-2 bg-[#2d4a22] text-white px-6 py-3 rounded-2xl font-bold hover:bg-[#1b3115] transition-all">
            <ArrowLeft size={18} /> Go Home
          </Link>
        </div>
      </div>
    );
  }

  const currentStep = getCurrentStepIndex();
  const isCancelled = order.status === 'CANCELLED';
  const isDelivered = order.status === 'DELIVERED';
  const statusColor = statusColors[order.status] || statusColors['PENDING'];

  return (
    <div className="min-h-screen bg-[#fdfcf8]">
      {/* Hero Section */}
      <section className="relative pt-28 sm:pt-32 pb-24 sm:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#2d4a22] via-[#1b3115] to-[#2d4a22]" />
        <div className="absolute inset-0 opacity-20 gradient-mesh" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link href="/orders" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-6 transition-colors font-bold text-sm">
            <ArrowLeft size={16} /> Back to Orders
          </Link>
          
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-4 border border-white/10">
                <Leaf size={14} />
                Order Tracking
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Order <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a68466] via-[#e8e6d9] to-[#a68466]">#{orderId.slice(-6)}</span>
              </h1>
              <p className="text-white/60 font-medium mt-2">
                Placed on {formatDate(order.createdAt)}
              </p>
            </div>
            
            <div className={clsx("px-5 py-3 rounded-2xl border font-black text-sm", statusColor.bg, statusColor.text, statusColor.border)}>
              {order.status.replace(/_/g, ' ')}
            </div>
          </div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute -bottom-px left-0 right-0 z-10">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-12 sm:h-16 lg:h-20">
            <path d="M0 80L60 70C120 60 240 40 360 30C480 20 600 20 720 25C840 30 960 40 1080 45C1200 50 1320 50 1380 50L1440 50V80H0Z" fill="#fdfcf8"/>
          </svg>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Status Timeline - Horizontal */}
          {!isCancelled && (
            <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-sm border border-gray-100">
              <h2 className="text-lg font-black text-[#1b3115] mb-6">Order Progress</h2>
              
              <div className="relative">
                {/* Progress Line */}
                <div className="absolute top-6 left-0 right-0 h-1 bg-gray-100 rounded-full hidden sm:block" />
                <div 
                  className="absolute top-6 left-0 h-1 bg-[#2d4a22] rounded-full hidden sm:block transition-all duration-500"
                  style={{ width: `${Math.max(0, (currentStep / (statusSteps.length - 1)) * 100)}%` }}
                />

                {/* Steps */}
                <div className="flex flex-col sm:flex-row sm:justify-between gap-4 sm:gap-0">
                  {statusSteps.map((step, index) => {
                    const StepIcon = step.icon;
                    const isCompleted = index <= currentStep;
                    const isCurrent = index === currentStep;
                    
                    return (
                      <div key={step.key} className="flex sm:flex-col items-center gap-3 sm:gap-2 relative">
                        <div className={clsx(
                          "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 transition-all z-10",
                          isCompleted 
                            ? "bg-[#2d4a22] text-white shadow-lg shadow-[#2d4a22]/20" 
                            : "bg-gray-100 text-gray-400"
                        )}>
                          {isCompleted && !isCurrent ? (
                            <CheckCircle size={20} />
                          ) : (
                            <StepIcon size={20} />
                          )}
                        </div>
                        <div className="sm:text-center">
                          <p className={clsx(
                            "text-xs font-bold",
                            isCompleted ? "text-[#1b3115]" : "text-gray-400"
                          )}>
                            {step.label}
                          </p>
                          {isCurrent && (
                            <span className="text-[10px] text-[#2d4a22] font-bold bg-[#2d4a22]/10 px-2 py-0.5 rounded-full">
                              Current
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Cancelled Banner */}
          {isCancelled && (
            <div className="bg-red-50 border border-red-200 rounded-[32px] p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 bg-red-100 rounded-2xl flex items-center justify-center">
                  <XCircle size={28} className="text-red-500" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-red-700">Order Cancelled</h2>
                  <p className="text-red-600 text-sm">This order has been cancelled and will not be processed.</p>
                </div>
              </div>
            </div>
          )}

          {/* Delivered Banner */}
          {isDelivered && (
            <div className="bg-[#2d4a22]/10 border border-[#2d4a22]/20 rounded-[32px] p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 bg-[#2d4a22] rounded-2xl flex items-center justify-center">
                  <CheckCircle size={28} className="text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#1b3115]">Order Delivered!</h2>
                  <p className="text-[#8c6b4f] text-sm">Your order has been successfully delivered. Thank you for shopping with us!</p>
                </div>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Status History */}
            <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-sm border border-gray-100">
              <h2 className="text-lg font-black text-[#1b3115] mb-6 flex items-center gap-2">
                <Clock size={20} className="text-[#8c6b4f]" /> Activity Timeline
              </h2>
              
              <div className="space-y-4">
                {/* If statusHistory exists and has entries, show them */}
                {order.statusHistory && order.statusHistory.length > 0 ? (
                  order.statusHistory.slice().reverse().map((history, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="relative">
                        <div className={clsx(
                          "h-3 w-3 rounded-full mt-1.5",
                          index === 0 ? "bg-[#2d4a22]" : "bg-gray-200"
                        )} />
                        {index < order.statusHistory.length - 1 && (
                          <div className="absolute top-4 left-1.5 w-0.5 h-full -ml-px bg-gray-100" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="font-bold text-[#1b3115] text-sm">
                          {history.status.replace(/_/g, ' ')}
                        </p>
                        {history.note && (
                          <p className="text-xs text-gray-500 mt-0.5">{history.note}</p>
                        )}
                        <p className="text-[10px] text-gray-400 mt-1">
                          {formatDate(history.timestamp)} at {formatTime(history.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  /* Fallback: show order placed entry from createdAt */
                  <>
                    <div className="flex gap-4">
                      <div className="relative">
                        <div className="h-3 w-3 rounded-full mt-1.5 bg-[#2d4a22]" />
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="font-bold text-[#1b3115] text-sm">
                          {order.status.replace(/_/g, ' ')}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">Current status</p>
                        <p className="text-[10px] text-gray-400 mt-1">
                          Updated
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="relative">
                        <div className="h-3 w-3 rounded-full mt-1.5 bg-gray-200" />
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="font-bold text-[#1b3115] text-sm">ORDER PLACED</p>
                        <p className="text-xs text-gray-500 mt-0.5">Order was placed successfully</p>
                        <p className="text-[10px] text-gray-400 mt-1">
                          {formatDate(order.createdAt)} at {formatTime(order.createdAt)}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Order Details */}
            <div className="space-y-6">
              {/* Estimated Delivery */}
              {order.estimatedDelivery && !isDelivered && !isCancelled && (
                <div className="bg-gradient-to-r from-[#2d4a22] to-[#1b3115] rounded-[32px] p-6 text-white">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center">
                      <Calendar size={24} />
                    </div>
                    <div>
                      <p className="text-white/70 text-xs font-bold uppercase tracking-widest">Estimated Delivery</p>
                      <p className="text-xl font-black">{formatDate(order.estimatedDelivery)}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Shipping Info */}
              {order.shippingDetails && (
                <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-sm border border-gray-100">
                  <h2 className="text-lg font-black text-[#1b3115] mb-4 flex items-center gap-2">
                    <MapPin size={20} className="text-[#8c6b4f]" /> Delivery Details
                  </h2>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <User size={16} className="text-[#8c6b4f]" />
                      <span className="font-bold text-[#1b3115]">{order.shippingDetails.name}</span>
                    </div>
                    {order.shippingDetails.contact && (
                      <div className="flex items-center gap-3">
                        <Phone size={16} className="text-[#8c6b4f]" />
                        <span className="text-gray-600">{order.shippingDetails.contact}</span>
                      </div>
                    )}
                    {order.shippingDetails.address && (
                      <div className="flex items-start gap-3">
                        <MapPin size={16} className="text-[#8c6b4f] mt-0.5" />
                        <span className="text-gray-600">{order.shippingDetails.address}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Order Summary */}
              {order.items && order.items.length > 0 && (
                <div className="bg-white rounded-[32px] p-6 sm:p-8 shadow-sm border border-gray-100">
                  <h2 className="text-lg font-black text-[#1b3115] mb-4 flex items-center gap-2">
                    <Package size={20} className="text-[#8c6b4f]" /> Order Items
                  </h2>
                  
                  <div className="space-y-3">
                    {order.items.map((item: any, index: number) => (
                      <div key={index} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0">
                        <div className="h-12 w-12 bg-[#fdfcf8] rounded-xl overflow-hidden">
                          {item.product?.image ? (
                            <img src={item.product.image} alt={item.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-gray-300">
                              <Package size={20} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-[#1b3115] text-sm">{item.name || item.product?.name}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-black text-[#1b3115]">{formatCurrency(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>

                  {order.totalAmount && (
                    <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                      <span className="font-bold text-[#8c6b4f]">Total</span>
                      <span className="text-2xl font-black text-[#1b3115]">{formatCurrency(order.totalAmount)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Help Section */}
          <div className="bg-[#fdfcf8] border border-gray-100 rounded-[32px] p-6 text-center">
            <p className="text-[#8c6b4f] text-sm font-medium">
              Need help with your order? <Link href="/contact" className="text-[#2d4a22] font-bold hover:underline">Contact us</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
