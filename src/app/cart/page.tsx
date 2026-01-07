'use client';

import { useCart } from '@/context/CartContext';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '@/lib/format';

export default function CartPage() {
  const { items, removeFromCart, clearCart, total } = useCart();
  const { data: session } = useSession();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!session) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-gray-50 p-8 rounded-full mb-6">
          <ShoppingBag size={48} className="text-gray-300" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Please login to view your cart</h1>
        <p className="text-gray-500 mb-8 max-w-md">Join FarmWhole to start ordering premium fresh produce.</p>
        <Link href="/" className="btn-primary px-8 py-3 rounded-full font-bold">
          Go Home
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-gray-50 p-8 rounded-full mb-6">
          <ShoppingBag size={48} className="text-gray-300" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
        <p className="text-gray-500 mb-8 max-w-md">Looks like you haven't added any fresh farm products yet.</p>
        <Link href="/products" className="btn-primary px-8 py-3 rounded-full font-bold shadow-lg shadow-primary/20">
          Browse Products
        </Link>
      </div>
    );
  }

  const handleCheckout = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ productId: i.productId, quantity: i.quantity }))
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
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8 tracking-tight">Shopping Cart</h1>
      
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
        <section className="lg:col-span-7">
          <ul className="border-t border-b border-gray-200 divide-y divide-gray-200">
            {items.map((item) => (
              <li key={item.productId} className="flex py-6 sm:py-10 bg-white px-4 sm:rounded-lg sm:mb-4 sm:border sm:border-gray-100 shadow-sm">
                <div className="flex-1 ml-4 flex flex-col justify-between sm:ml-6">
                  <div className="relative pr-9 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:pr-0">
                    <div>
                      <div className="flex justify-between">
                        <h3 className="text-sm">
                          <Link href={`/products`} className="font-bold text-gray-700 hover:text-gray-800 text-lg">
                            {item.name}
                          </Link>
                        </h3>
                      </div>
                      <p className="mt-1 text-sm font-medium text-gray-900">{formatCurrency(item.price)} / unit</p>
                    </div>

                    <div className="mt-4 sm:mt-0 sm:pr-9">
                      <label className="sr-only">Quantity</label>
                      <span className="text-gray-500 text-sm">Qty: {item.quantity}</span>
                      
                      <div className="absolute top-0 right-0">
                        <button
                          onClick={() => removeFromCart(item.productId)}
                          className="-m-2 p-2 inline-flex text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <span className="sr-only">Remove</span>
                          <Trash2 className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 flex text-sm text-gray-700 space-x-2">
                    <span className="font-semibold">Subtotal:</span>
                    <span>{formatCurrency(item.price * item.quantity)}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Order Summary */}
        <section className="mt-16 bg-white rounded-2xl shadow-lg border border-gray-100 px-4 py-6 sm:p-6 lg:p-8 lg:mt-0 lg:col-span-5 sticky top-24">
          <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>

          <dl className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <dt className="text-sm text-gray-600">Subtotal</dt>
              <dd className="text-sm font-medium text-gray-900">{formatCurrency(total)}</dd>
            </div>
            <div className="flex items-center justify-between border-t border-gray-200 pt-4">
              <dt className="text-base font-bold text-gray-900">Order Total</dt>
              <dd className="text-base font-bold text-primary-dark">{formatCurrency(total)}</dd>
            </div>
          </dl>

          <div className="mt-6">
            <button
              onClick={handleCheckout}
              disabled={isSubmitting}
              className="w-full bg-primary border border-transparent rounded-xl shadow-md py-4 px-4 text-base font-bold text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-dark disabled:bg-gray-300 disabled:cursor-not-allowed transition-all flex justify-center items-center gap-2"
            >
              {isSubmitting ? 'Processing...' : (
                <>
                  Checkout <ArrowRight size={18} />
                </>
              )}
            </button>
            <p className="mt-4 text-center text-xs text-gray-500">
              By placing this order, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}