'use client';

import { useState, useEffect, useRef } from 'react';
import { Bell, Package, MessageSquare, DollarSign, Users, AlertTriangle, Sparkles, X, Check, Trash2, Clock, ClipboardList, CheckCircle } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import clsx from 'clsx';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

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

const notificationIcons: Record<string, any> = {
  NEW_ORDER: Package,
  NEW_MESSAGE: MessageSquare,
  PAYMENT_RECEIVED: DollarSign,
  NEW_USER: Users,
  LOW_STOCK: AlertTriangle,
  TASK_ASSIGNED: ClipboardList,
  TASK_UPDATED: CheckCircle,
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

interface NotificationBellProps {
  isScrolled: boolean;
}

export default function NotificationBell({ isScrolled }: NotificationBellProps) {
  const { data: session } = useSession();
  const user = session?.user as any;
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

    const socket: Socket = io();
    socket.on('new-notification', (notification: Notification) => {
      // Filter notification based on target user/role
      const isTargetedToMe = notification.forUser === user?.id;
      const isTargetedToMyRole = notification.forRole === user?.role;
      const isGlobal = !notification.forUser && !notification.forRole;

      if (isTargetedToMe || isTargetedToMyRole || isGlobal) {
        setNotifications(prev => [notification, ...prev.slice(0, 9)]);
        setUnreadCount(prev => prev + 1);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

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
      const deleted = notifications.find(n => n._id === id);
      if (deleted && !deleted.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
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
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          "relative p-3 rounded-2xl transition-all duration-300 group",
          isOpen 
            ? isScrolled ? "bg-primary/10 text-primary" : "bg-white/20 text-white" 
            : isScrolled ? "hover:bg-primary/5 text-gray-600" : "hover:bg-white/10 text-white"
        )}
      >
        <Bell className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 h-4 w-4 bg-[#8c6b4f] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed md:absolute inset-x-4 md:inset-auto md:right-0 top-24 md:top-full mt-4 md:mt-4 w-auto md:w-96 bg-white rounded-[32px] shadow-2xl border border-gray-100 overflow-hidden z-[100] animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-primary/5 to-transparent">
            <h3 className="font-black text-primary">Notifications</h3>
            <div className="flex items-center gap-4">
              {unreadCount > 0 && (
                <button 
                  onClick={markAllAsRead}
                  className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                >
                  <Check size={12} /> Read all
                </button>
              )}
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 px-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="max-h-[60vh] overflow-y-auto no-scrollbar">
            {notifications.length === 0 ? (
              <div className="p-12 text-center">
                <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell size={32} className="text-gray-200" />
                </div>
                <p className="text-sm text-gray-400 font-bold">No notifications yet</p>
              </div>
            ) : (
              notifications.map((notif) => {
                const Icon = notificationIcons[notif.type] || Sparkles;
                const colorClass = notificationColors[notif.type] || 'bg-gray-500';
                
                return (
                  <div 
                    key={notif._id}
                    className={clsx(
                      "p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer group relative",
                      !notif.read && "bg-primary/[0.02]"
                    )}
                  >
                    <div className="flex gap-4">
                      <div className={clsx("h-10 w-10 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg", colorClass)}>
                        <Icon size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold text-sm text-primary truncate">{notif.title}</p>
                          {!notif.read && (
                            <span className="h-2 w-2 bg-primary rounded-full shrink-0 mt-1.5" />
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{notif.message}</p>
                        <div className="flex items-center justify-between mt-2">
                           <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{formatTime(notif.createdAt)}</p>
                           <button 
                              onClick={(e) => deleteNotification(notif._id, e)}
                              className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors md:opacity-0 md:group-hover:opacity-100"
                            >
                              <Trash2 size={14} />
                            </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <Link 
            href="/profile" 
            onClick={() => setIsOpen(false)}
            className="block p-4 text-center text-xs font-bold text-gray-400 hover:text-primary hover:bg-gray-50 transition-colors border-t border-gray-100"
          >
            View all in profile
          </Link>
        </div>
      )}
    </div>
  );
}
