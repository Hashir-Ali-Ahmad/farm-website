'use client';

import { useCart } from '@/context/CartContext';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { Trash2, ArrowRight, ShoppingBag, Minus, Plus, CreditCard, Receipt, ShieldCheck, Package, MapPin, Phone, User } from 'lucide-react';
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
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-white p-10 rounded-[40px] shadow-2xl shadow-primary/5 flex flex-col items-center max-w-sm w-full border border-gray-100">
          <div className="bg-gray-50 p-8 rounded-full mb-8 relative">
            <ShoppingBag size={64} className="text-gray-300" />
            <div className="absolute -top-2 -right-2 bg-primary h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-black">?</div>
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">Access Restricted</h1>
          <p className="text-gray-500 mb-8 font-medium leading-relaxed">Please sign in to your FarmWhole account to manage your fresh produce cart.</p>
          <Link href="/" className="w-full bg-primary text-white py-4 rounded-3xl font-black text-sm shadow-xl shadow-primary/20 hover:bg-primary-dark transition-all">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-white p-10 rounded-[40px] shadow-2xl shadow-primary/5 flex flex-col items-center max-w-sm w-full border border-gray-100">
          <div className="bg-gray-50 p-8 rounded-full mb-8">
            <ShoppingBag size={64} className="text-gray-300" />
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-3 tracking-tight">Cart is Empty</h1>
          <p className="text-gray-500 mb-8 font-medium leading-relaxed">Your manifest is clear. Explore our sustainable farm collections to start your order.</p>
          <Link href="/products" className="w-full bg-primary text-white py-4 rounded-3xl font-black text-sm shadow-xl shadow-primary/20 hover:bg-primary-dark transition-all">
            Browse Catalog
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

    // Basic phone validation: allows +, -, space, and digits. Min 7, Max 15 characters.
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
    <div className="bg-gray-50/50 min-h-screen">
      <div className="max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tighter sm:text-5xl">Your Manifest</h1>
            <p className="text-gray-400 font-bold mt-2 uppercase tracking-[0.2em] text-xs">Review your selection of fresh produce</p>
          </div>
          <p className="bg-white px-6 py-2 rounded-full border border-gray-100 shadow-sm text-sm font-black text-primary uppercase tracking-widest">{items.length} Items Total</p>
        </div>
        
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
          <section className="lg:col-span-7 space-y-8">
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.productId} className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 flex group">
                  {/* Image Section */}
                  <div className="w-32 sm:w-48 bg-gray-50 relative overflow-hidden shrink-0">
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
                  <div className="flex-1 p-6 sm:p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="text-xl font-black text-gray-900 group-hover:text-primary transition-colors leading-tight mb-1 truncate max-w-[200px] sm:max-w-xs">
                          {item.name}
                        </h3>
                        <button
                          onClick={() => removeFromCart(item.productId)}
                          className="text-gray-300 hover:text-red-500 transition-colors p-1"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-gray-400 mb-6 uppercase tracking-wider">{formatCurrency(item.price)} / unit</p>
                    </div>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center bg-gray-50 p-1.5 rounded-2xl border border-gray-100 shadow-inner w-fit">
                          <button
                            onClick={() => item.quantity > item.moq && updateQuantity(item.productId, item.quantity - 1)}
                            disabled={item.quantity <= item.moq}
                            className="h-10 w-10 flex items-center justify-center rounded-xl hover:bg-white hover:shadow-sm text-gray-500 disabled:opacity-20 transition-all"
                          >
                            <Minus size={16} strokeWidth={3} />
                          </button>
                          <span className="w-12 text-center font-black text-gray-900 text-base">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            disabled={(inventory[item.productId] || 0) <= item.quantity}
                            className="h-10 w-10 flex items-center justify-center rounded-xl hover:bg-white hover:shadow-sm text-gray-500 disabled:opacity-20 transition-all"
                          >
                            <Plus size={16} strokeWidth={3} />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded border border-gray-100">MIN: {item.moq}</span>
                          {(inventory[item.productId] || 0) <= item.quantity && (
                            <span className="text-[9px] font-black text-orange-500 uppercase tracking-widest bg-orange-50 px-2 py-0.5 rounded border border-orange-100 animate-pulse">MAX STOCK</span>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">Subtotal</p>
                        <p className="text-2xl font-black text-primary-dark">{formatCurrency(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Shipping Form */}
            <div className="bg-white rounded-[40px] shadow-sm border border-gray-100 p-8 space-y-6">
              <div className="border-b border-gray-50 pb-4">
                <h2 className="text-xl font-black text-gray-900 flex items-center gap-2">
                  <MapPin className="text-primary" /> Delivery Details
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Recipient Name</label>
                  <div className="relative">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="text" 
                      className="w-full bg-gray-50 border border-gray-100 p-4 pl-10 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all font-bold text-sm"
                      placeholder="Full Name"
                      value={shippingDetails.name}
                      onChange={(e) => setShippingDetails({...shippingDetails, name: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Contact Number</label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                      type="tel" 
                      className="w-full bg-gray-50 border border-gray-100 p-4 pl-10 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all font-bold text-sm"
                      placeholder="+92 320 1234567"
                      value={shippingDetails.contact}
                      onChange={(e) => setShippingDetails({...shippingDetails, contact: e.target.value})}
                    />
                  </div>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">Delivery Address</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-4 top-4 text-gray-400" />
                    <textarea 
                      className="w-full bg-gray-50 border border-gray-100 p-4 pl-10 rounded-2xl focus:bg-white resize-none focus:border-primary/20 outline-none transition-all font-bold text-sm min-h-[100px]"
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
            <div className="bg-white rounded-[40px] shadow-2xl shadow-primary/5 border border-gray-100 overflow-hidden">
              <div className="p-8 border-b border-gray-50 bg-primary/5">
                <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                  <Receipt className="text-primary" />
                  Order Summary
                </h2>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <dt className="text-gray-400 uppercase tracking-widest">Gross Manifest</dt>
                    <dd className="text-gray-900 font-black">{formatCurrency(total)}</dd>
                  </div>
                  {/* <div className="flex items-center justify-between text-sm font-bold">
                    <dt className="text-gray-400 uppercase tracking-widest">Logistics/Shipping</dt>
                    <dd className="text-green-600 font-black">CALCULATING...</dd>
                  </div> */}
                  <div className="h-px bg-gray-100 w-full" />
                  <div className="flex items-center justify-between pt-2">
                    <dt className="text-lg font-black text-gray-900">Total Valuation</dt>
                    <dd className="text-3xl font-black text-primary-dark tracking-tighter">{formatCurrency(total)}</dd>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-3xl space-y-4 border border-gray-100">
                  <div className="flex items-center gap-3 text-primary">
                    <ShieldCheck size={20} />
                    <p className="text-xs font-black uppercase tracking-widest">Farm-Direct Guarantee</p>
                  </div>
                  <p className="text-xs text-gray-500 font-medium leading-relaxed italic">
                    "Ethically raised, sustainably sourced, and freshly harvested within 24 hours of your confirmed order."
                  </p>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={isSubmitting}
                  className={clsx(
                    "w-full py-5 px-6 rounded-[24px] font-black text-base transition-all duration-300 flex items-center justify-center gap-3 group relative overflow-hidden shadow-xl",
                    isSubmitting 
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                      : "bg-primary text-white hover:bg-primary-dark shadow-primary/30 active:scale-95"
                  )}
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <div className="h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                      PROCESSING...
                    </span>
                  ) : (
                    <>
                      CONFIRM & PLACE ORDER
                      <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-4 pt-4 opacity-30 grayscale hover:opacity-100 transition-opacity">
                   <CreditCard size={24} />
                   <div className="h-4 w-px bg-gray-300" />
                   <ShoppingBag size={24} />
                </div>
              </div>
            </div>
            
            <p className="mt-6 text-center text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">
              Terms of Harvest Apply &bull; FarmWhole LLC
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}