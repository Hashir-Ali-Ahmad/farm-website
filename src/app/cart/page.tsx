'use client';

import { useCart } from '@/context/CartContext';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { Trash2, ArrowRight, ShoppingBag, Minus, Plus, CreditCard, Receipt, ShieldCheck, Package, MapPin, Phone, User, Leaf, Sparkles } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import clsx from 'clsx';

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, clearCart, total, inventory } = useCart();
  const { data: session } = useSession();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shippingDetails, setShippingDetails] = useState({
    name: session?.user?.name || '',
    contact: '',
    address: ''
  });

  if (!session) {
    return (
      <div className="min-h-screen bg-[#fdfcf8] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-12 rounded-[40px] shadow-2xl shadow-[#2d4a22]/5 flex flex-col items-center max-w-sm w-full border border-gray-100">
          <div className="bg-[#2d4a22]/10 p-8 rounded-full mb-8 relative">
            <ShoppingBag size={64} className="text-[#2d4a22]" />
            <div className="absolute -top-2 -right-2 bg-[#8c6b4f] h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-black">?</div>
          </div>
          <h1 className="text-3xl font-black text-[#1b3115] mb-3 tracking-tight">Access Restricted</h1>
          <p className="text-[#8c6b4f] mb-8 font-medium leading-relaxed text-center">Please sign in to your FarmWhole account to manage your fresh produce cart.</p>
          <Link href="/" className="w-full bg-[#2d4a22] text-white py-4 rounded-3xl font-black text-sm text-center shadow-xl shadow-[#2d4a22]/20 hover:bg-[#1b3115] transition-all">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#fdfcf8] flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-1/4 left-[10%] w-64 h-64 bg-[#2d4a22]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-[10%] w-48 h-48 bg-[#8c6b4f]/5 rounded-full blur-3xl" />
        
        <div className="bg-white p-10 sm:p-14 rounded-[40px] shadow-2xl shadow-[#2d4a22]/10 flex flex-col items-center max-w-md w-full border border-gray-100 relative overflow-hidden">
          {/* Decorative corner */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#2d4a22]/5 to-transparent rounded-bl-full" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-[#8c6b4f]/5 to-transparent rounded-tr-full" />
          
          <div className="relative">
            <div className="bg-gradient-to-br from-[#2d4a22]/10 to-[#2d4a22]/5 p-8 rounded-full mb-8 relative">
              <ShoppingBag size={56} className="text-[#2d4a22]" />
              <div className="absolute -bottom-1 -right-1 bg-[#8c6b4f] h-6 w-6 rounded-full flex items-center justify-center">
                <Sparkles size={12} className="text-white" />
              </div>
            </div>
          </div>
          
          <h1 className="text-2xl sm:text-3xl font-black text-[#1b3115] mb-3 tracking-tight text-center">Your Cart is Empty</h1>
          <p className="text-[#8c6b4f] mb-8 font-medium leading-relaxed text-center text-sm sm:text-base">
            Discover our selection of fresh, farm-direct produce and start building your order.
          </p>
          
          <Link href="/products" className="w-full bg-[#2d4a22] text-white py-4 rounded-2xl font-black text-sm text-center shadow-xl shadow-[#2d4a22]/20 hover:bg-[#1b3115] hover:shadow-2xl transition-all flex items-center justify-center gap-2 group">
            <Leaf size={16} />
            Browse Products
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckout = async () => {
    if (!shippingDetails.name || !shippingDetails.contact || !shippingDetails.address) {
      alert('Please fill in all shipping details before proceeding.');
      return;
    }

    const phoneRegex = /^\+?[0-9\s\-]{7,15}$/;
    if (!phoneRegex.test(shippingDetails.contact)) {
      alert('Please enter a valid contact number (e.g., +1234567890 or 0300-1234567).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
          shippingDetails
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to place order');
      }

      clearCart();
      router.push('/orders');
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfcf8]">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#2d4a22] via-[#1b3115] to-[#2d4a22]" />
        <div className="absolute inset-0 opacity-20 gradient-mesh" />
        
        {/* Floating Elements */}
        <div className="absolute top-1/3 left-[8%] animate-float opacity-10">
          <ShoppingBag size={60} className="text-white" />
        </div>
        <div className="absolute bottom-1/4 right-[12%] animate-float-delayed opacity-10">
          <Sparkles size={50} className="text-white" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-xs font-bold uppercase tracking-widest mb-4 border border-white/10">
                <Leaf size={14} />
                Review Your Selection
              </span>
              <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a68466] via-[#e8e6d9] to-[#a68466]">Manifest</span>
              </h1>
              <p className="text-white/60 font-bold mt-2 uppercase tracking-widest text-xs">Fresh produce selection</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full border border-white/10">
              <span className="text-sm font-black text-white">{items.length} Items</span>
            </div>
          </div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute -bottom-px left-0 right-0">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-12 sm:h-16 lg:h-20">
            <path d="M0 80L60 70C120 60 240 40 360 30C480 20 600 20 720 25C840 30 960 40 1080 45C1200 50 1320 50 1380 50L1440 50V80H0Z" fill="#fdfcf8"/>
          </svg>
        </div>
      </section>

      {/* Cart Content */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="max-w-7xl mx-auto">
          <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
            <section className="lg:col-span-7 space-y-6">
              {/* Cart Items */}
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.productId} className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#2d4a22]/10 transition-all duration-500 flex group">
                    {/* Image Section */}
                    <div className="w-28 sm:w-40 bg-[#fdfcf8] relative overflow-hidden shrink-0">
                      {item.image ? (
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-700" 
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-gray-200">
                          <Package size={48} />
                        </div>
                      )}
                    </div>

                    {/* Content Section */}
                    <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="text-lg font-black text-[#1b3115] group-hover:text-[#2d4a22] transition-colors leading-tight mb-1 truncate max-w-[180px] sm:max-w-xs">
                            {item.name}
                          </h3>
                          <button
                            onClick={() => removeFromCart(item.productId)}
                            className="text-gray-300 hover:text-red-500 transition-colors p-1"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                        <p className="text-xs font-bold text-[#8c6b4f] mb-4">{formatCurrency(item.price)} / unit</p>
                      </div>

                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center bg-[#fdfcf8] p-1 rounded-xl border border-gray-100 w-fit">
                            <button
                              onClick={() => item.quantity > item.moq && updateQuantity(item.productId, item.quantity - 1)}
                              disabled={item.quantity <= item.moq}
                              className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-white hover:shadow-sm text-[#8c6b4f] disabled:opacity-20 transition-all"
                            >
                              <Minus size={14} strokeWidth={3} />
                            </button>
                            <span className="w-10 text-center font-black text-[#1b3115] text-sm">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              disabled={(inventory[item.productId] || 0) <= item.quantity}
                              className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-white hover:shadow-sm text-[#8c6b4f] disabled:opacity-20 transition-all"
                            >
                              <Plus size={14} strokeWidth={3} />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black text-[#8c6b4f] bg-[#fdfcf8] px-2 py-0.5 rounded border border-gray-100">MIN: {item.moq}</span>
                            {(inventory[item.productId] || 0) <= item.quantity && (
                              <span className="text-[9px] font-black text-orange-500 bg-orange-50 px-2 py-0.5 rounded border border-orange-100 animate-pulse">MAX</span>
                            )}
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-[9px] font-black text-[#8c6b4f] uppercase tracking-widest mb-0.5">Subtotal</p>
                          <p className="text-xl font-black text-[#1b3115]">{formatCurrency(item.price * item.quantity)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Shipping Form */}
              <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 p-6 sm:p-8 space-y-6">
                <div className="border-b border-gray-50 pb-4">
                  <h2 className="text-xl font-black text-[#1b3115] flex items-center gap-2">
                    <MapPin className="text-[#2d4a22]" /> Delivery Details
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest ml-1">Recipient Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8c6b4f]" />
                      <input 
                        type="text" 
                        className="w-full bg-[#fdfcf8] border border-gray-100 p-4 pl-10 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all font-bold text-sm"
                        placeholder="Full Name"
                        value={shippingDetails.name}
                        onChange={(e) => setShippingDetails({...shippingDetails, name: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest ml-1">Contact Number</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8c6b4f]" />
                      <input 
                        type="tel" 
                        className="w-full bg-[#fdfcf8] border border-gray-100 p-4 pl-10 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all font-bold text-sm"
                        placeholder="+92 320 1234567"
                        value={shippingDetails.contact}
                        onChange={(e) => setShippingDetails({...shippingDetails, contact: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest ml-1">Delivery Address</label>
                    <div className="relative">
                      <MapPin size={16} className="absolute left-4 top-4 text-[#8c6b4f]" />
                      <textarea 
                        className="w-full bg-[#fdfcf8] border border-gray-100 p-4 pl-10 rounded-2xl focus:bg-white resize-none focus:border-[#2d4a22]/20 outline-none transition-all font-bold text-sm min-h-[100px]"
                        placeholder="123 Farm Lane, Agriculture City, State"
                        value={shippingDetails.address}
                        onChange={(e) => setShippingDetails({...shippingDetails, address: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Order Summary */}
            <aside className="mt-12 lg:mt-0 lg:col-span-5 lg:sticky lg:top-24">
              <div className="bg-white rounded-[32px] shadow-xl shadow-[#2d4a22]/5 border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-50 bg-gradient-to-r from-[#2d4a22]/5 to-transparent">
                  <h2 className="text-xl font-black text-[#1b3115] flex items-center gap-3">
                    <Receipt className="text-[#2d4a22]" />
                    Order Summary
                  </h2>
                </div>

                <div className="p-6 space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold text-[#8c6b4f] uppercase tracking-widest">Subtotal</span>
                      <span className="font-black text-[#1b3115]">{formatCurrency(total)}</span>
                    </div>
                    <div className="h-px bg-gray-100 w-full" />
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-black text-[#1b3115]">Total</span>
                      <span className="text-2xl font-black text-[#2d4a22]">{formatCurrency(total)}</span>
                    </div>
                  </div>

                  <div className="bg-[#fdfcf8] p-5 rounded-2xl space-y-3 border border-gray-100">
                    <div className="flex items-center gap-2 text-[#2d4a22]">
                      <ShieldCheck size={18} />
                      <p className="text-[10px] font-black uppercase tracking-widest">Farm-Direct Guarantee</p>
                    </div>
                    <p className="text-xs text-[#8c6b4f] font-medium leading-relaxed">
                      Ethically raised, sustainably sourced, and freshly harvested within 24 hours of your confirmed order.
                    </p>
                  </div>

                  <button
                    onClick={handleCheckout}
                    disabled={isSubmitting}
                    className={clsx(
                      "w-full py-4 px-6 rounded-2xl font-black text-sm transition-all duration-300 flex items-center justify-center gap-3 group",
                      isSubmitting 
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                        : "bg-[#2d4a22] text-white hover:bg-[#1b3115] shadow-xl shadow-[#2d4a22]/30 active:scale-95"
                    )}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <div className="h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                        PROCESSING...
                      </span>
                    ) : (
                      <>
                        PLACE ORDER
                        <ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-center gap-4 pt-2 opacity-30">
                     <CreditCard size={20} />
                     <div className="h-4 w-px bg-gray-300" />
                     <ShoppingBag size={20} />
                  </div>
                </div>
              </div>
              
              <p className="mt-6 text-center text-[10px] text-[#8c6b4f] font-bold uppercase tracking-widest">
                Terms of Harvest Apply • FarmWhole LLC
              </p>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}