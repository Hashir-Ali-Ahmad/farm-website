'use client';

import { Menu, LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';

interface HeaderProps {
  activeTab: string;
  onMenuClick: () => void;
}

export default function Header({ activeTab, onMenuClick }: HeaderProps) {
  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-4 md:px-8 z-20 shrink-0">
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="p-2 -ml-2 text-gray-500 md:hidden hover:bg-gray-100 rounded-lg">
          <Menu size={24} />
        </button>
        <h1 className="text-xl md:text-2xl font-black text-gray-900 capitalize tracking-tight">
          {activeTab.replace('-', ' ')}
        </h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full border border-green-100">
           <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
           <span className="text-[10px] font-black uppercase tracking-wider">Live System</span>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}
