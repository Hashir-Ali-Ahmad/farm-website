'use client';

import { useState, useEffect, useRef } from 'react';
import { Menu, LogOut, Bell, X, Check, Package, MessageSquare, DollarSign, Users, AlertTriangle, Sparkles, Trash2, Clock } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import { io, Socket } from 'socket.io-client';
import clsx from 'clsx';

interface HeaderProps {
  activeTab: string;
  onMenuClick: () => void;
}

interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
  forUser?: string;
  forRole?: string;
}

const tabTitles: Record<string, { title: string; subtitle: string }> = {
  orders: { title: 'Orders', subtitle: 'Manage customer orders' },
  products: { title: 'Products', subtitle: 'Product catalog management' },
  inventory: { title: 'Inventory', subtitle: 'Stock levels & tracking' },
  finance: { title: 'Finance', subtitle: 'Revenue & transactions' },
  messages: { title: 'Messages', subtitle: 'Customer inquiries' },
  users: { title: 'Users', subtitle: 'User management' },
  tasks: { title: 'Tasks', subtitle: 'Assign & track worker activities' },
};

const notificationIcons: Record<string, any> = {
  NEW_ORDER: Package,
  NEW_MESSAGE: MessageSquare,
  PAYMENT_RECEIVED: DollarSign,
  NEW_USER: Users,
  LOW_STOCK: AlertTriangle,
  TASK_ASSIGNED: Clock,
  TASK_UPDATED: Sparkles,
  SYSTEM: Sparkles,
};

const notificationColors: Record<string, string> = {
  NEW_ORDER: 'bg-blue-500',
  NEW_MESSAGE: 'bg-purple-500',
  PAYMENT_RECEIVED: 'bg-green-500',
  NEW_USER: 'bg-cyan-500',
  LOW_STOCK: 'bg-orange-500',
  TASK_ASSIGNED: 'bg-amber-500',
  TASK_UPDATED: 'bg-emerald-500',
  SYSTEM: 'bg-gray-500',
};

let socket: Socket;

export default function Header({ activeTab, onMenuClick }: HeaderProps) {
  const { data: session } = useSession();
  const user = session?.user;
  const tabInfo = tabTitles[activeTab] || { title: activeTab, subtitle: '' };
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Play notification sound using Web Audio API
  const playNotificationSound = () => {
    try {
      // Create audio context on first use (to comply with browser autoplay policies)
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      // Pleasant bell-like notification tone
      oscillator.frequency.setValueAtTime(830, ctx.currentTime); // High note
      oscillator.type = 'sine';
      
      // Fade in and out for smooth sound
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
      gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.3);
    } catch {
      // Web Audio API not supported or blocked
    }
  };

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch('/api/notifications?limit=10');
        if (res.ok) {
          const data = await res.json();
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount);
        }
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
      }
    };

    fetchNotifications();
    
    // Socket.IO for real-time notifications
    socket = io();
    
    socket.on('new-notification', (notification: Notification) => {
      // Filter notification based on target user/role
      const isTargetedToMe = notification.forUser === (user as any)?.id;
      const isTargetedToMyRole = notification.forRole === (user as any)?.role;
      const isGlobal = !notification.forUser && !notification.forRole;

      if (isTargetedToMe || isTargetedToMyRole || isGlobal) {
        setNotifications(prev => [notification, ...prev.slice(0, 9)]);
        setUnreadCount(prev => prev + 1);
        playNotificationSound();
      }
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const markAllAsRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true })
      });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const deleteNotification = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(`/api/notifications?id=${id}`, { method: 'DELETE' });
      setNotifications(prev => prev.filter(n => n._id !== id));
      // Update unread count if deleted notification was unread
      const deleted = notifications.find(n => n._id === id);
      if (deleted && !deleted.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  const deleteAllNotifications = async () => {
    try {
      // Delete all by sending delete request without specific id
      await Promise.all(notifications.map(n => 
        fetch(`/api/notifications?id=${n._id}`, { method: 'DELETE' })
      ));
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Failed to delete all notifications:', error);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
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
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className={clsx(
                "relative p-2.5 rounded-xl transition-all",
                isOpen 
                  ? "text-[#2d4a22] bg-[#2d4a22]/10" 
                  : "text-gray-400 hover:text-[#2d4a22] hover:bg-[#2d4a22]/5"
              )}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-5 w-5 bg-[#8c6b4f] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown */}
            {isOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-[#2d4a22]/5 to-transparent">
                  <h3 className="font-black text-[#1b3115]">Notifications</h3>
                  <div className="flex items-center gap-3">
                    {unreadCount > 0 && (
                      <button 
                        onClick={markAllAsRead}
                        className="text-xs font-bold text-[#2d4a22] hover:underline flex items-center gap-1"
                      >
                        <Check size={12} /> Read all
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button 
                        onClick={deleteAllNotifications}
                        className="text-xs font-bold text-red-500 hover:underline flex items-center gap-1"
                      >
                        <Trash2 size={12} /> Clear all
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center">
                      <Bell size={32} className="text-gray-200 mx-auto mb-3" />
                      <p className="text-sm text-gray-400 font-medium">No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((notif) => {
                      const Icon = notificationIcons[notif.type] || Sparkles;
                      const colorClass = notificationColors[notif.type] || 'bg-gray-500';
                      
                      return (
                        <div 
                          key={notif._id}
                          className={clsx(
                            "p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer group",
                            !notif.read && "bg-[#2d4a22]/5"
                          )}
                        >
                          <div className="flex gap-3">
                            <div className={clsx("h-9 w-9 rounded-xl flex items-center justify-center text-white shrink-0", colorClass)}>
                              <Icon size={18} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-bold text-sm text-[#1b3115] truncate">{notif.title}</p>
                                <div className="flex items-center gap-1 shrink-0">
                                  {!notif.read && (
                                    <span className="h-2 w-2 bg-[#2d4a22] rounded-full" />
                                  )}
                                  <button 
                                    onClick={(e) => deleteNotification(notif._id, e)}
                                    className="p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{notif.message}</p>
                              <p className="text-[10px] text-gray-400 mt-1 font-medium">{formatTime(notif.createdAt)}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="p-3 border-t border-gray-100 text-center">
                    <span className="text-[10px] font-medium text-gray-400">
                      Notifications auto-delete after 30 days
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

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
