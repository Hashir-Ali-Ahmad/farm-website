'use client';

import { useState } from 'react';
import { Plus, User as UserIcon, Shield, Mail, X } from 'lucide-react';
import { User } from '@/types';
import UserForm from './UserForm';

// Extended User type for Admin (adding to shared types later or here)
interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'WHOLESALE' | 'RETAIL';
  image?: string;
  createdAt: string;
}

interface UsersTabProps {
  users: AdminUser[];
  onRefresh: () => void;
}

export default function UsersTab({ users, onRefresh }: UsersTabProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <p className="text-sm font-bold text-gray-400">{users.length} Users Registered</p>
         <button onClick={() => setIsFormOpen(true)} className="bg-primary text-white px-6 py-3 rounded-2xl font-black text-sm hover:shadow-xl hover:shadow-primary/20 transition-all flex items-center gap-2">
           <Plus size={20}/> Create User
         </button>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b">
            <tr>
              <th className="px-8 py-5">User</th>
              <th className="px-8 py-5">Role</th>
              <th className="px-8 py-5">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.map((user) => (
              <tr key={user._id} className="hover:bg-gray-50/30 transition-colors">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 shrink-0 overflow-hidden">
                      {user.image ? <img src={user.image} alt={user.name} className="h-full w-full object-cover" /> : <UserIcon size={20} />}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{user.name || 'Unnamed'}</p>
                      <p className="text-xs text-gray-500 font-medium">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-5">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 
                    user.role === 'WHOLESALE' ? 'bg-blue-100 text-blue-700' : 
                    'bg-green-100 text-green-700'
                  }`}>
                    <Shield size={12} />
                    {user.role}
                  </span>
                </td>
                <td className="px-8 py-5 text-sm font-bold text-gray-500">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-lg p-8 md:p-12 shadow-2xl relative animate-in fade-in zoom-in duration-300">
            <button onClick={() => setIsFormOpen(false)} className="absolute top-8 right-8 text-gray-400 hover:text-gray-900 bg-gray-50 p-2 rounded-full"><X size={24}/></button>
            <h3 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">Create New User</h3>
            <UserForm onClose={() => setIsFormOpen(false)} onSuccess={() => { setIsFormOpen(false); onRefresh(); }} />
          </div>
        </div>
      )}
    </div>
  );
}
