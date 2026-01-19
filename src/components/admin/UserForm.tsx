'use client';

import { useState } from 'react';
import CustomSelect from '@/components/ui/CustomSelect';
import { User, Mail, Shield } from 'lucide-react';

interface UserFormProps {
  onClose: () => void;
  onSuccess: () => void;
  currentUserRole: string;
}

export default function UserForm({ onClose, onSuccess, currentUserRole }: UserFormProps) {
  const [data, setData] = useState({
    name: '',
    email: '',
    role: 'RETAIL'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (res.ok) {
        onSuccess();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to create user');
      }
    } catch (error) {
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const labelClass = "text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest mb-2 flex items-center gap-1.5 ml-1";
  
  const roles = [
    { label: 'Retail Customer', value: 'RETAIL' },
    { label: 'Wholesale Partner', value: 'WHOLESALE' },
    { label: 'Worker', value: 'WORKER' },
    ...(currentUserRole === 'OWNER' ? [{ label: 'Administrator', value: 'ADMIN' }] : []),
    ...(currentUserRole === 'OWNER' ? [{ label: 'Owner', value: 'OWNER' }] : []),
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className={labelClass}><User size={12} /> Full Name</label>
        <input 
          type="text" 
          className="w-full bg-[#fdfcf8] border-2 border-gray-100 p-4 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all text-sm font-bold" 
          value={data.name} 
          onChange={e=>setData({...data, name: e.target.value})} 
          required 
          placeholder="John Doe"
        />
      </div>
      
      <div>
        <label className={labelClass}><Mail size={12} /> Email Address</label>
        <input 
          type="email" 
          className="w-full bg-[#fdfcf8] border-2 border-gray-100 p-4 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all text-sm font-bold" 
          value={data.email} 
          onChange={e=>setData({...data, email: e.target.value})} 
          required 
          placeholder="john@example.com"
        />
      </div>

      <div>
        <label className={labelClass}><Shield size={12} /> Role</label>
        <CustomSelect 
          value={data.role} 
          options={roles} 
          onChange={(val) => setData({...data, role: val})} 
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button 
          type="button" 
          onClick={onClose} 
          className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-3xl font-black text-sm hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
        <button 
          type="submit" 
          disabled={loading} 
          className="flex-[2] bg-[#2d4a22] text-white py-4 rounded-3xl font-black text-sm shadow-xl shadow-[#2d4a22]/30 hover:bg-[#1b3115] transition-all disabled:opacity-70"
        >
          {loading ? 'Creating...' : 'Create User'}
        </button>
      </div>
    </form>
  );
}
