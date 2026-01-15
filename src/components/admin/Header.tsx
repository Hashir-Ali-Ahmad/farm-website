'use client';

import { Menu, LogOut, Bell, RefreshCw } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';

interface HeaderProps {
  activeTab: string;
  onMenuClick: () => void;
}

const tabTitles: Record<string, { title: string; subtitle: string }> = {
  orders: { title: 'Orders', subtitle: 'Manage customer orders' },
  products: { title: 'Products', subtitle: 'Product catalog management' },
  inventory: { title: 'Inventory', subtitle: 'Stock levels & tracking' },
  finance: { title: 'Finance', subtitle: 'Revenue & transactions' },
  messages: { title: 'Messages', subtitle: 'Customer inquiries' },
  users: { title: 'Users', subtitle: 'User management' },
};

export default function Header({ activeTab, onMenuClick }: HeaderProps) {
  const { data: session } = useSession();
  const user = session?.user;
  const tabInfo = tabTitles[activeTab] || { title: activeTab, subtitle: '' };

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="bg-white/80 backdrop-blur-xl border-b border-gray-100 px-4 md:px-8 py-4 z-20 shrink-0">
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <button 
            onClick={onMenuClick} 
            className="p-2.5 -ml-2 text-gray-500 md:hidden hover:bg-gray-100 rounded-xl transition-colors"
          >
            <Menu size={22} />
          </button>
          
          <div>
            <p className="text-xs font-bold text-[#8c6b4f] mb-0.5 hidden sm:block">
              {getGreeting()}, {user?.name?.split(' ')[0] || 'Admin'}
            </p>
            <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight">
              {tabInfo.title}
            </h1>
            <p className="text-xs font-medium text-gray-400 hidden md:block">
              {tabInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Live System Badge */}
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#2d4a22]/5 to-[#4f7742]/10 text-[#2d4a22] rounded-full border border-[#2d4a22]/10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4f7742] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2d4a22]"></span>
            </span>
            <span className="text-[10px] font-black uppercase tracking-wider">Live</span>
          </div>

          {/* Notification Bell */}
          <button className="relative p-2.5 text-gray-400 hover:text-[#2d4a22] hover:bg-[#2d4a22]/5 rounded-xl transition-all">
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-[#8c6b4f] rounded-full ring-2 ring-white" />
          </button>

          {/* Logout Button */}
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-2 px-3 md:px-4 py-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all font-bold text-sm"
          >
            <LogOut size={18} />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
