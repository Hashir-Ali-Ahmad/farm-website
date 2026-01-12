'use client';

import Link from 'next/link';
import { X, LayoutDashboard, ShoppingBag, BarChart3, Package, MessageSquare, Users } from 'lucide-react';
import clsx from 'clsx';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Sidebar({ isOpen, onClose, activeTab, onTabChange }: SidebarProps) {
  const TabButton = ({ id, label, icon: Icon }: any) => (
    <button
      onClick={() => { onTabChange(id); onClose(); }}
      className={clsx(
        "w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-all duration-200",
        activeTab === id 
          ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]" 
          : "text-gray-500 hover:bg-gray-50 hover:text-primary"
      )}
    >
      <Icon size={20} />
      {label}
    </button>
  );

  return (
    <aside className={clsx(
      "fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200 transition-transform duration-300 transform md:translate-x-0 md:static md:inset-0",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="flex flex-col h-full">
        <div className="p-8 flex items-center justify-between">
          <Link href="/" className="font-black text-2xl tracking-tight text-primary-dark">
            Farm<span className="text-secondary">Admin</span>
          </Link>
          <button onClick={onClose} className="md:hidden text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 mb-2">Management</div>
          <TabButton id="orders" label="Live Orders" icon={ShoppingBag} />
          <TabButton id="inventory" label="Inventory" icon={BarChart3} />
          <TabButton id="products" label="Products" icon={Package} />
          <TabButton id="messages" label="Messages" icon={MessageSquare} />
          <TabButton id="users" label="Users" icon={Users} />
          <Link href="/" className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-500 hover:text-primary rounded-xl transition-all">
             <LayoutDashboard size={20} />
             Public Site
          </Link>
        </nav>
      </div>
    </aside>
  );
}
