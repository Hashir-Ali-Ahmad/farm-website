'use client';

import Link from 'next/link';
import { useSession, signIn, signOut } from 'next-auth/react';
import { ShoppingCart, Menu, X, Leaf, User as UserIcon, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

export default function Navbar() {
  const { data: session } = useSession();
  const { items } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Hide global navbar on admin routes to prevent double-header/sidebar conflicts
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const cartCount = items.length;

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-accent-dark shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0 flex items-center gap-2 group">
              <div className="bg-primary p-2 rounded-full text-white group-hover:bg-primary-dark transition-colors">
                <Leaf size={24} />
              </div>
              <span className="font-bold text-2xl tracking-tight text-primary-dark">
                Farm<span className="text-secondary">Whole</span>
              </span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-text-muted hover:text-primary font-medium transition-colors">
              Home
            </Link>
            <Link href="/products" className="text-text-muted hover:text-primary font-medium transition-colors">
              Shop
            </Link>
            {session?.user.role === 'ADMIN' && (
              <Link href="/admin" className="text-text-muted hover:text-primary font-medium transition-colors">
                Dashboard
              </Link>
            )}
            
            <div className="flex items-center space-x-6 pl-6 border-l border-gray-200">
               {/* Cart Icon */}
              <Link href="/cart" className="relative text-text-muted hover:text-primary transition-colors p-1">
                <ShoppingCart className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-white text-[10px] font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>

              {session ? (
                <div className="relative flex items-center gap-4">
                  <Link href="/orders" className="flex items-center gap-2 text-sm font-medium text-text-main hover:text-primary transition-colors">
                    <UserIcon size={18} />
                    <span>My Orders</span>
                  </Link>
                  <button
                    onClick={() => signOut()}
                    className="flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700 transition-colors bg-red-50 px-3 py-1.5 rounded-full"
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => signIn('google')}
                  className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-full text-sm font-medium shadow-md hover:shadow-lg transition-all"
                >
                  Login / Sign Up
                </button>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden gap-4">
             <Link href="/cart" className="relative text-text-muted hover:text-primary transition-colors p-1">
                <ShoppingCart className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-white text-[10px] font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-text-muted hover:text-primary hover:bg-accent focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={clsx("md:hidden bg-white border-t border-gray-100", isOpen ? "block" : "hidden")}>
        <div className="px-4 pt-2 pb-6 space-y-1">
          <Link 
            href="/" 
            onClick={() => setIsOpen(false)}
            className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-accent"
          >
            Home
          </Link>
          <Link 
            href="/products" 
            onClick={() => setIsOpen(false)}
            className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-accent"
          >
            Shop Farm Products
          </Link>
          {session?.user.role === 'ADMIN' && (
            <Link 
              href="/admin" 
              onClick={() => setIsOpen(false)}
              className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-accent"
            >
              Admin Dashboard
            </Link>
          )}
           {session && (
            <Link 
              href="/orders" 
              onClick={() => setIsOpen(false)}
              className="block px-3 py-3 rounded-md text-base font-medium text-gray-700 hover:text-primary hover:bg-accent"
            >
              My Orders
            </Link>
          )}
          <div className="pt-4 mt-4 border-t border-gray-100">
            {session ? (
              <div className="px-3">
                <div className="flex items-center gap-3 mb-4">
                   <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {session.user.name?.[0] || 'U'}
                   </div>
                   <div>
                      <p className="text-sm font-medium text-gray-900">{session.user.name}</p>
                      <p className="text-xs text-gray-500">{session.user.email}</p>
                   </div>
                </div>
                <button
                  onClick={() => signOut()}
                  className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-md text-sm font-medium"
                >
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            ) : (
              <div className="px-3">
                <button
                  onClick={() => signIn('google')}
                  className="w-full bg-primary text-white px-4 py-3 rounded-md text-base font-medium shadow-sm"
                >
                  Login with Google
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}