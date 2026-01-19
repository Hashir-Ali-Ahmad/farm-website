'use client';

import { useState, useEffect } from 'react';
import { User, Mail, Shield, ShoppingBag, ClipboardList, LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';
import clsx from 'clsx';
import WorkerTasks from '@/components/profile/WorkerTasks';
import { io, Socket } from 'socket.io-client';

interface ProfileClientProps {
  user: {
    _id: string;
    name?: string;
    email: string;
    image?: string;
    role: string;
  };
}

export default function ProfileClient({ user: initialUser }: ProfileClientProps) {
  const [user, setUser] = useState(initialUser);
  const [activeTab, setActiveTab] = useState(
    initialUser.role === 'WORKER' || initialUser.role === 'ADMIN' || initialUser.role === 'OWNER' ? 'tasks' : 'info'
  );

  const isStaff = ['OWNER', 'ADMIN', 'WORKER'].includes(user.role);

  // Listen for real-time user updates
  useEffect(() => {
    const socket: Socket = io();

    socket.on('user-update', (updatedUser: typeof user) => {
      if (updatedUser._id === user._id || updatedUser.email === user.email) {
        setUser(prev => ({ ...prev, ...updatedUser }));
        // Show tasks tab if role became staff
        if (['OWNER', 'ADMIN', 'WORKER'].includes(updatedUser.role)) {
          setActiveTab('tasks');
        }
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user._id, user.email]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-8 sticky top-32">
            <div className="flex flex-col items-center text-center space-y-4 mb-8">
              <div className="relative">
                <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-[#2d4a22] to-[#1b3115] flex items-center justify-center text-white text-3xl font-black shadow-xl ring-4 ring-[#2d4a22]/10 overflow-hidden">
                  {user.image ? (
                    <img src={user.image} alt={user.name} className="h-full w-full object-cover" />
                  ) : (
                    user.name?.[0] || 'U'
                  )}
                </div>
                <div className="absolute -bottom-2 -right-2 h-8 w-8 rounded-xl bg-white shadow-lg border border-gray-100 flex items-center justify-center text-[#2d4a22]">
                  <Shield size={16} />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 leading-tight">{user.name || 'User'}</h2>
                <span className="inline-block mt-1 px-3 py-1 rounded-full bg-[#2d4a22]/10 text-[#2d4a22] text-[10px] font-black uppercase tracking-widest">
                  {user.role}
                </span>
              </div>
            </div>

            <nav className="space-y-2">
              <button
                onClick={() => setActiveTab('info')}
                className={clsx(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all",
                  activeTab === 'info' ? "bg-[#2d4a22] text-white shadow-lg" : "text-gray-500 hover:bg-gray-50"
                )}
              >
                <User size={18} /> Profile Info
              </button>
              
              {isStaff && (
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={clsx(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all",
                    activeTab === 'tasks' ? "bg-[#2d4a22] text-white shadow-lg" : "text-gray-500 hover:bg-gray-50"
                  )}
                >
                  <ClipboardList size={18} /> My Tasks
                </button>
              )}

              <button
                onClick={() => (window.location.href = '/orders')}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-50 transition-all"
              >
                <ShoppingBag size={18} /> Order History
              </button>

              <div className="pt-4 mt-4 space-y-2">
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-rose-500 hover:bg-rose-50 transition-all"
                >
                  <LogOut size={18} /> Logout
                </button>
              </div>
            </nav>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1">
          {activeTab === 'info' && (
            <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm p-8 min-h-[500px] animate-in slide-in-from-bottom-4 duration-500">
              <h3 className="text-2xl font-black text-gray-900 mb-8 tracking-tight">Personal Information</h3>
              <div className="space-y-6">
                <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400">
                      <Mail size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email Address</p>
                      <p className="font-bold text-gray-900">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-gray-400">
                      <Shield size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Account Priority</p>
                      <p className="font-bold text-gray-900">{user.role}</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 bg-[#2d4a22]/5 rounded-3xl border border-[#2d4a22]/5">
                  <h4 className="font-bold text-[#2d4a22] mb-2">Account Status</h4>
                  <p className="text-sm text-[#2d4a22]/70 leading-relaxed">
                    Your account is currently active and healthy. As a {user.role}, you have access to specialized operational features.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tasks' && isStaff && (
            <div className="animate-in slide-in-from-bottom-4 duration-500">
              <WorkerTasks />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
