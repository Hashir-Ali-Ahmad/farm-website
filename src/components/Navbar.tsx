'use client';

import Link from 'next/link';
import { useSession, signIn, signOut } from 'next-auth/react';
import { ShoppingCart, User, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import clsx from 'clsx';

export default function Navbar() {
  const { data: session } = useSession();
  const { items } = useCart();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-green-700 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="font-bold text-xl">
              FarmWhole
            </Link>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <Link href="/" className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium">Home</Link>
                <Link href="/products" className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium">Products</Link>
                {session && (
                  <Link href="/orders" className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium">My Orders</Link>
                )}
                {session?.user.role === 'ADMIN' && (
                  <Link href="/admin" className="hover:bg-green-600 px-3 py-2 rounded-md text-sm font-medium">Admin Dashboard</Link>
                )}
              </div>
            </div>
          </div>
          <div className="hidden md:block">
            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              {session && (
                 <Link href="/cart" className="relative p-2 hover:bg-green-600 rounded-full">
                    <ShoppingCart className="h-6 w-6" />
                    {items.length > 0 && (
                      <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                        {items.length}
                      </span>
                    )}
                 </Link>
              )}
              {session ? (
                <>
                  <span className="text-sm">{session.user.name} ({session.user.role})</span>
                  <button
                    onClick={() => signOut()}
                    className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  onClick={() => signIn('google')}
                  className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Login with Google
                </button>
              )}
            </div>
          </div>
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md hover:bg-green-600 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link href="/" className="block hover:bg-green-600 px-3 py-2 rounded-md text-base font-medium">Home</Link>
            <Link href="/products" className="block hover:bg-green-600 px-3 py-2 rounded-md text-base font-medium">Products</Link>
            {session && (
              <Link href="/orders" className="block hover:bg-green-600 px-3 py-2 rounded-md text-base font-medium">My Orders</Link>
            )}
            {session?.user.role === 'ADMIN' && (
              <Link href="/admin" className="block hover:bg-green-600 px-3 py-2 rounded-md text-base font-medium">Admin</Link>
            )}
            {session ? (
              <button
                onClick={() => signOut()}
                className="w-full text-left block bg-red-600 hover:bg-red-700 px-3 py-2 rounded-md text-base font-medium mt-2"
              >
                Logout
              </button>
            ) : (
              <button
                onClick={() => signIn('google')}
                className="w-full text-left block bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded-md text-base font-medium mt-2"
              >
                Login with Google
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
