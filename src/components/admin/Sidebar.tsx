import { LayoutDashboard, ShoppingCart, Package, MessageSquare, Users, X, DollarSign, ExternalLink } from 'lucide-react';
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
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <aside className={clsx(
      "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="h-full flex flex-col">
        <div className="p-8 flex items-center justify-between">
              <span 
                className="font-extrabold text-2xl tracking-tight transition-colors duration-300">
                Farm<span style={{ color: '#8c6b4f' }}>Admin</span>
              </span>         
          <button onClick={onClose} className="md:hidden text-gray-400 hover:text-gray-900"><X size={24}/></button>
        </div>

        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { onTabChange(item.id); onClose(); }}
                className={clsx(
                  "w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all duration-200 group",
                  isActive 
                    ? "bg-primary text-white shadow-xl shadow-primary/20" 
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <Icon size={20} className={clsx("transition-transform duration-300", isActive ? "scale-110" : "group-hover:scale-110")} />
                <span>{item.label}</span>
              </button>
            );
          })}
          
          <Link
            href="/"
            className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-all duration-200 group mt-4 border-t border-gray-100"
          >
            <ExternalLink size={20} className="group-hover:scale-110 transition-transform duration-300" />
            <span>Public Site</span>
          </Link>
        </nav>

        <div className="p-8 border-t border-gray-50">
          <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
             <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center text-primary font-black shadow-sm overflow-hidden">
                {user?.image ? (
                  <img src={user.image} alt={user.name || ''} className="h-full w-full object-cover" />
                ) : (
                  (user?.name?.[0] || 'A')
                )}
             </div>
             <div className="min-w-0">
               <p className="text-xs font-black text-gray-900 uppercase tracking-wider truncate">{user?.name || 'Admin User'}</p>
               <p className="text-[10px] font-bold text-gray-400">{(user as any)?.role || 'ADMIN'}</p>
             </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
