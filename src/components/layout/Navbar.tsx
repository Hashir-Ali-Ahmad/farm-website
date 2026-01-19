'use client';

import Link from 'next/link';
import { useSession, signIn, signOut } from 'next-auth/react';
import { ShoppingCart, Menu, X, Leaf, User as UserIcon, LogOut, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { useScrollDirection } from '@/hooks/useScrollAnimation';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { data: session } = useSession();
  const { items } = useCart();
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { scrollDirection, scrollY } = useScrollDirection();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Hide global navbar on admin routes
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const cartCount = items.length;
  const isScrolled = scrollY > 50;
  const isHidden = scrollDirection === 'down' && scrollY > 300;

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'Shop' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ];

  const isActiveLink = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname?.startsWith(href);
  };

  return (
    <>
      <nav 
        className={clsx(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          isScrolled 
            ? "bg-white/80 backdrop-blur-xl shadow-lg shadow-black/5 border-b border-white/20" 
            : "bg-primary",
          isHidden && !isOpen ? "-translate-y-full" : "translate-y-0"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0 flex items-center gap-3 group">
              <div className={clsx(
                "p-2.5 rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3",
                isScrolled ? "bg-primary text-white" : "bg-white/20 backdrop-blur-sm border border-white/30"
              )}>
                <Leaf size={24} className="text-white transition-transform duration-300" />
              </div>
              <span 
                className="font-extrabold text-2xl tracking-tight transition-colors duration-300"
                style={{ color: isScrolled ? '#1b3115' : '#ffffff' }}
              >
                Farm<span style={{ color: '#8c6b4f' }}>Whole</span>
              </span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={clsx(
                    "relative px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300",
                    isActiveLink(link.href)
                      ? isScrolled 
                        ? "bg-green-900/10" 
                        : "bg-white/20"
                      : isScrolled
                        ? "hover:bg-green-900/5"
                        : "hover:bg-white/10"
                  )}
                  style={{ 
                    color: isActiveLink(link.href)
                      ? (isScrolled ? '#2d4a22' : '#ffffff')
                      : (isScrolled ? '#52525b' : 'rgba(255,255,255,0.9)')
                  }}
                >
                  {link.label}
                  {isActiveLink(link.href) && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-current" />
                  )}
                </Link>
              ))}
              
              {(session?.user.role === 'ADMIN' || session?.user.role === 'OWNER') && (
                <Link
                  href="/admin"
                  className={clsx(
                    "px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-300",
                    isScrolled ? "hover:bg-green-900/5" : "hover:bg-white/10"
                  )}
                  style={{ color: isScrolled ? '#52525b' : 'rgba(255,255,255,0.9)' }}
                >
                  Dashboard
                </Link>
              )}
            </div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center gap-4">
              {/* Cart */}
              <Link 
                href="/cart" 
                className={clsx(
                  "relative p-3 rounded-2xl transition-all duration-300 group",
                  isScrolled ? "hover:bg-green-900/5" : "hover:bg-white/10"
                )}
                style={{ color: isScrolled ? '#52525b' : '#ffffff' }}
              >
                <ShoppingCart className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full text-white text-[10px] font-bold" style={{ backgroundColor: '#8c6b4f' }}>
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Notifications */}
              {session && (
                <NotificationBell isScrolled={isScrolled} />
              )}

              {session ? (
                <div className="flex items-center gap-3">
                  <Link 
                    href="/profile" 
                    className={clsx(
                      "flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-300",
                      isScrolled ? "hover:bg-green-900/5" : "hover:bg-white/10"
                    )}
                    style={{ color: isScrolled ? '#52525b' : 'rgba(255,255,255,0.9)' }}
                  >
                    <UserIcon size={16} />
                    <span>Profile</span>
                  </Link>
                  <button
                    onClick={() => signOut()}
                    className={clsx(
                      "flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all duration-300",
                      "bg-red-500/10 text-red-600 hover:bg-red-500/20"
                    )}
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className={clsx(
                    "px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 btn-glow",
                    isScrolled
                      ? "bg-primary text-white hover:bg-primary-dark"
                      : "bg-white text-primary-dark hover:bg-white/90"
                  )}
                >
                  Get Started
                </Link>
              )}
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-3 md:hidden">
              <Link 
                href="/cart" 
                className={clsx(
                  "relative p-2.5 rounded-xl transition-all duration-300",
                  isScrolled ? "text-gray-600" : "text-white"
                )}
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-white text-[10px] font-bold">
                    {cartCount}
                  </span>
                )}
              </Link>
              
              {/* Notifications */}
              {session && (
                <NotificationBell isScrolled={isScrolled} />
              )}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                  "p-2.5 rounded-xl transition-all duration-300",
                  isScrolled ? "text-gray-600 hover:bg-gray-100" : "text-white hover:bg-white/10"
                )}
              >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div 
        className={clsx(
          "fixed inset-0 z-40 md:hidden transition-all duration-500",
          isOpen ? "visible" : "invisible"
        )}
      >
        {/* Backdrop */}
        <div 
          className={clsx(
            "absolute inset-0 bg-primary-dark/95 backdrop-blur-xl transition-opacity duration-500",
            isOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setIsOpen(false)}
        />
        
        {/* Menu Content */}
        <div 
          className={clsx(
            "absolute inset-x-0 top-0 pt-24 px-6 pb-8 transition-all duration-500",
            isOpen ? "translate-y-0 opacity-100" : "-translate-y-8 opacity-0"
          )}
        >
          <nav className="space-y-2">
            {navLinks.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={clsx(
                  "flex items-center justify-between px-5 py-4 rounded-2xl text-lg font-semibold transition-all duration-300",
                  isActiveLink(link.href)
                    ? "bg-white/20 text-white"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                )}
                style={{ 
                  transitionDelay: isOpen ? `${index * 50}ms` : '0ms',
                  transform: isOpen ? 'translateX(0)' : 'translateX(-20px)',
                  opacity: isOpen ? 1 : 0
                }}
              >
                {link.label}
                <ChevronRight size={18} className="opacity-50" />
              </Link>
            ))}
            
            {(session?.user.role === 'ADMIN' || session?.user.role === 'OWNER') && (
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-between px-5 py-4 rounded-2xl text-lg font-semibold text-white/70 hover:text-white hover:bg-white/10 transition-all duration-300"
                style={{ transitionDelay: isOpen ? '150ms' : '0ms' }}
              >
                Dashboard
                <ChevronRight size={18} className="opacity-50" />
              </Link>
            )}
          </nav>

          {/* Mobile Auth Section */}
          <div className="mt-8 pt-8 border-t border-white/10">
            {session ? (
              <div className="space-y-3">
                <div className="flex items-center gap-4 px-5 py-4 bg-white/10 rounded-2xl">
                  <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-lg">
                    {session.user.name?.[0] || 'U'}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{session.user.name}</p>
                    <p className="text-sm text-white/60">{session.user.email}</p>
                  </div>
                </div>
                <Link
                  href="/profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 w-full px-5 py-4 bg-white/10 text-white rounded-2xl font-semibold hover:bg-white/20 transition-colors"
                >
                  <UserIcon size={18} />
                  My Profile
                </Link>
                <button
                  onClick={() => signOut()}
                  className="flex items-center justify-center gap-2 w-full px-5 py-4 bg-red-500/20 text-red-300 rounded-2xl font-semibold hover:bg-red-500/30 transition-colors"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="w-full flex items-center justify-center px-5 py-4 bg-white text-primary-dark rounded-2xl font-bold text-lg hover:bg-white/90 transition-colors"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Spacer to prevent content from going under fixed navbar */}
      <div className="h-20" />
    </>
  );
}