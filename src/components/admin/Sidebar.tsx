'use client';

import { LayoutDashboard, ShoppingCart, Package, MessageSquare, Users, X, DollarSign, ExternalLink, Leaf, ClipboardList } from 'lucide-react';
import clsx from 'clsx';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Sidebar({ isOpen, onClose, activeTab, onTabChange }: SidebarProps) {
  const { data: session } = useSession();
  const user = session?.user;

  const navItems = [
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'inventory', label: 'Inventory', icon: LayoutDashboard },
    { id: 'finance', label: 'Finance', icon: DollarSign },
    { id: 'tasks', label: 'Tasks', icon: ClipboardList },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <aside className={clsx(
      "fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-500 ease-out md:relative md:translate-x-0",
      "bg-gradient-to-b from-[#1b3115] via-[#1f3a18] to-[#162a11]",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
      
      <div className="h-full flex flex-col relative z-10">
        {/* Logo Section */}
        <div className="p-6 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3 group">
            <div className="p-2.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
              <Leaf size={24} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-white">
                Farm<span className="text-[#a68466]">Admin</span>
              </span>
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Control Panel</span>
            </div>
          </Link>
          <button onClick={onClose} className="md:hidden p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-xl transition-all">
            <X size={20}/>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 py-2">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { onTabChange(item.id); onClose(); }}
                className={clsx(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 group relative overflow-hidden",
                  isActive 
                    ? "bg-white text-[#1b3115] shadow-lg shadow-black/20" 
                    : "text-white/70 hover:text-white hover:bg-white/10"
                )}
                style={{ 
                  animationDelay: `${index * 50}ms`
                }}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#4f7742] rounded-r-full" />
                )}
                
                <div className={clsx(
                  "p-1.5 rounded-lg transition-all duration-300",
                  isActive 
                    ? "bg-[#2d4a22]/10" 
                    : "bg-white/5 group-hover:bg-white/10"
                )}>
                  <Icon size={16} className={clsx(
                    "transition-transform duration-300",
                    isActive ? "scale-110" : "group-hover:scale-110"
                  )} />
                </div>
                <span className="flex-1 text-left">{item.label}</span>
                
                {/* Hover glow effect */}
                {!isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                )}
              </button>
            );
          })}
          
          {/* External Link */}
          <div className="pt-4 mt-4 border-t border-white/10">
            <Link
              href="/"
              className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-sm font-bold text-white/50 hover:text-white hover:bg-white/5 transition-all duration-300 group"
            >
              <div className="p-2 rounded-xl bg-white/5 group-hover:bg-white/10 transition-colors">
                <ExternalLink size={18} className="group-hover:scale-110 transition-transform duration-300" />
              </div>
              <span>Visit Public Site</span>
            </Link>
          </div>
        </nav>

        {/* User Profile */}
        <div className="p-4">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#4f7742] to-[#2d4a22] flex items-center justify-center text-white font-black shadow-lg overflow-hidden ring-2 ring-white/10">
              {user?.image ? (
                <img src={user.image} alt={user.name || ''} className="h-full w-full object-cover" />
              ) : (
                <span className="text-lg">{user?.name?.[0] || 'A'}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate">{user?.name || 'Admin User'}</p>
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-wider">
                {(user as any)?.role || 'ADMIN'}
              </p>
            </div>
            <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse ring-4 ring-green-400/20" />
          </div>
        </div>
      </div>
    </aside>
  );
}
