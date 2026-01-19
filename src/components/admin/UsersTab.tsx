import { useState, useMemo } from 'react';
import { Plus, User as UserIcon, Shield, Mail, X, Search, Ban, Trash2, CheckCircle, Eye, Lock, Users } from 'lucide-react';
import UserForm from './UserForm';
import { Skeleton } from '@/components/ui/Skeleton';
import CustomSelect from '@/components/ui/CustomSelect';
import clsx from 'clsx';
import { useSession } from 'next-auth/react';

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'OWNER' | 'ADMIN' | 'WORKER' | 'WHOLESALE' | 'RETAIL';
  status: 'ACTIVE' | 'BANNED';
  image?: string;
  createdAt: string;
}

interface UsersTabProps {
  users: AdminUser[];
  isLoading?: boolean;
  onRefresh: () => void;
}

export default function UsersTab({ users, isLoading = false, onRefresh }: UsersTabProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const { data: session } = useSession();
  const currentUserRole = (session?.user as any)?.role || 'RETAIL';

  const getUserStatus = (user: AdminUser) => user.status || 'ACTIVE';

  const canEditUser = (targetUser: AdminUser) => {
    if (currentUserRole === 'OWNER') return true;
    if (targetUser.role === 'ADMIN' || targetUser.role === 'OWNER') return false;
    return true;
  };

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = 
        (user.name?.toLowerCase() || '').includes(search.toLowerCase()) || 
        user.email.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
      const matchesStatus = statusFilter === 'ALL' || getUserStatus(user) === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const handleUpdateUser = async (userId: string, updates: Partial<AdminUser>) => {
    if (!userId) return;
    const res = await fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (res.ok) {
      onRefresh();
      if (selectedUser?._id === userId) {
        setSelectedUser(prev => prev ? { ...prev, ...updates } : null);
      }
    } else {
      const errorData = await res.json();
      alert(`Failed to update user: ${errorData.error || 'Unknown error'}`);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!userId) return;
    if (!confirm('Are you sure you want to permanently delete this user?')) return;
    const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
    if (res.ok) {
      onRefresh();
      setSelectedUser(null);
    } else {
      const errorData = await res.json();
      alert(`Failed to delete user: ${errorData.error || 'Unknown error'}`);
    }
  };

  const getRoleBadgeStyles = (role: string) => {
    switch(role) {
      case 'OWNER': return 'bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-700 border-amber-200';
      case 'ADMIN': return 'bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-700 border-purple-200';
      case 'WORKER': return 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 border-blue-200';
      case 'WHOLESALE': return 'bg-gradient-to-r from-[#2d4a22]/10 to-[#4f7742]/10 text-[#2d4a22] border-[#2d4a22]/20';
      default: return 'bg-gradient-to-r from-[#8c6b4f]/10 to-[#a68466]/10 text-[#8c6b4f] border-[#8c6b4f]/20';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
         <div>
           <h2 className="text-2xl font-black text-[#1b3115] tracking-tight">User Management</h2>
           <p className="text-sm font-bold text-[#8c6b4f]">
             {isLoading ? <Skeleton className="h-5 w-32" /> : `${filteredUsers.length} Users found`}
           </p>
         </div>
         <button 
           onClick={() => setIsFormOpen(true)} 
           className="bg-[#2d4a22] text-white px-6 py-3 rounded-2xl font-black text-sm hover:bg-[#1b3115] hover:shadow-xl hover:shadow-[#2d4a22]/20 transition-all flex items-center gap-2 self-start"
         >
           <Plus size={20}/> Create User
         </button>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8c6b4f]" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="w-full bg-white border border-gray-100 p-4 pl-12 rounded-2xl outline-none focus:border-[#2d4a22]/30 focus:ring-2 focus:ring-[#2d4a22]/10 transition-all font-bold text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <CustomSelect 
          value={roleFilter} 
          options={[
            { label: 'All Roles', value: 'ALL' },
            { label: 'Owner', value: 'OWNER' },
            { label: 'Admin', value: 'ADMIN' },
            { label: 'Worker', value: 'WORKER' },
            { label: 'Wholesale', value: 'WHOLESALE' },
            { label: 'Retail', value: 'RETAIL' }
          ]} 
          onChange={setRoleFilter} 
        />
        <CustomSelect 
          value={statusFilter} 
          options={[
            { label: 'All Status', value: 'ALL' },
            { label: 'Active', value: 'ACTIVE' },
            { label: 'Banned', value: 'BANNED' }
          ]} 
          onChange={setStatusFilter} 
        />
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead className="bg-[#2d4a22]/5 text-[#2d4a22]/70 font-black text-[10px] uppercase tracking-widest border-b border-[#2d4a22]/10">
              <tr>
                <th className="px-8 py-5">User</th>
                <th className="px-8 py-5">Role</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5">Joined</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-48" />
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5"><Skeleton className="h-6 w-24 rounded-full" /></td>
                    <td className="px-8 py-5"><Skeleton className="h-6 w-20 rounded-full" /></td>
                    <td className="px-8 py-5"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-8 py-5"><Skeleton className="h-10 w-10 ml-auto rounded-xl" /></td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-12 text-center">
                    <Users size={48} className="mx-auto text-gray-200 mb-4" />
                    <p className="font-bold text-gray-400">No users found matching your criteria</p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const status = getUserStatus(user);
                  return (
                    <tr key={user._id} className={clsx("hover:bg-[#fdfcf8] transition-colors", status === 'BANNED' && "opacity-60")}>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#2d4a22]/10 to-[#8c6b4f]/10 flex items-center justify-center text-[#2d4a22] shrink-0 overflow-hidden">
                            {user.image ? <img src={user.image} alt={user.name} className="h-full w-full object-cover" /> : <UserIcon size={20} />}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 text-sm">{user.name || 'Unnamed'}</p>
                            <p className="text-xs text-[#8c6b4f] font-medium">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${getRoleBadgeStyles(user.role)}`}>
                          <Shield size={12} />
                          {user.role}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          status === 'ACTIVE' ? 'bg-[#2d4a22]/10 text-[#2d4a22]' : 'bg-red-100 text-red-700'
                        }`}>
                          {status === 'ACTIVE' ? <CheckCircle size={12} /> : <Ban size={12} />}
                          {status}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-sm font-bold text-[#8c6b4f]">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-8 py-5 text-right">
                        <button 
                          onClick={() => setSelectedUser(user)}
                          className="p-2.5 bg-[#fdfcf8] text-[#8c6b4f] hover:text-[#2d4a22] hover:bg-[#2d4a22]/10 rounded-xl transition-all relative"
                        >
                          {!canEditUser(user) && <Lock size={12} className="absolute -top-1 -right-1 text-gray-400" />}
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Management Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-[#1b3115]/60 backdrop-blur-sm z-[100] flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white rounded-t-[40px] md:rounded-[40px] w-full max-w-xl shadow-2xl relative animate-in fade-in slide-in-from-bottom-full md:zoom-in duration-500 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 md:p-12 pb-4 flex items-center justify-between bg-gradient-to-r from-[#2d4a22]/5 to-transparent border-b border-gray-100">
               <h3 className="text-xl md:text-3xl font-black text-[#1b3115] tracking-tight">User Details</h3>
               <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-[#1b3115] bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"><X size={20} className="md:size-6"/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 md:p-12 pt-6 space-y-6 md:space-y-8">
              {!canEditUser(selectedUser) && (
                <div className="bg-[#8c6b4f]/10 text-[#8c6b4f] p-4 rounded-2xl text-sm font-bold flex items-center gap-2 border border-[#8c6b4f]/20">
                  <Lock size={18} />
                  <span>Admin accounts cannot be modified here for security.</span>
                </div>
              )}

              <div className="flex flex-col md:flex-row items-center gap-4 md:gap-6">
                <div className="h-20 w-20 md:h-24 md:w-24 rounded-[28px] md:rounded-[32px] bg-gradient-to-br from-[#2d4a22]/10 to-[#8c6b4f]/10 flex items-center justify-center text-[#2d4a22] overflow-hidden shadow-inner border border-gray-100 shrink-0">
                  {selectedUser.image ? <img src={selectedUser.image} alt={selectedUser.name} className="h-full w-full object-cover" /> : <UserIcon size={32} className="md:size-12" />}
                </div>
                <div className="text-center md:text-left">
                  <h4 className="text-2xl font-black text-[#1b3115]">{selectedUser.name || 'Unnamed User'}</h4>
                  <p className="text-[#8c6b4f] font-bold flex items-center justify-center md:justify-start gap-2"><Mail size={16}/> {selectedUser.email}</p>
                </div>
              </div>

              <div className={clsx("grid grid-cols-1 md:grid-cols-2 gap-6", !canEditUser(selectedUser) && "opacity-50 pointer-events-none")}>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest ml-1">Account Role</label>
                  <CustomSelect 
                    value={selectedUser.role} 
                    options={[
                      ...(currentUserRole === 'OWNER' ? [{ label: 'Owner', value: 'OWNER' }] : []),
                      ...(currentUserRole === 'OWNER' ? [{ label: 'Admin', value: 'ADMIN' }] : []),
                      { label: 'Worker', value: 'WORKER' },
                      { label: 'Wholesale', value: 'WHOLESALE' },
                      { label: 'Retail', value: 'RETAIL' }
                    ]} 
                    onChange={(val) => handleUpdateUser(selectedUser._id, { role: val as any })} 
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest ml-1">Account Status</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleUpdateUser(selectedUser._id, { status: 'ACTIVE' })}
                      disabled={selectedUser.role === 'OWNER'}
                      className={clsx(
                        "flex-1 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                        selectedUser.role === 'OWNER' ? "opacity-50 cursor-not-allowed bg-gray-50 text-gray-400" :
                        getUserStatus(selectedUser) === 'ACTIVE' 
                          ? "bg-[#2d4a22] text-white shadow-lg shadow-[#2d4a22]/20 ring-4 ring-[#2d4a22]/10" 
                          : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                      )}
                    >
                      {getUserStatus(selectedUser) === 'ACTIVE' && <CheckCircle size={14} />}
                      Active
                    </button>
                    <button 
                      onClick={() => handleUpdateUser(selectedUser._id, { status: 'BANNED' })}
                      disabled={selectedUser.role === 'OWNER'}
                      className={clsx(
                        "flex-1 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                        selectedUser.role === 'OWNER' ? "opacity-50 cursor-not-allowed bg-gray-50 text-gray-400" :
                        getUserStatus(selectedUser) === 'BANNED' 
                          ? "bg-red-600 text-white shadow-lg shadow-red-200 ring-4 ring-red-100" 
                          : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                      )}
                    >
                      {getUserStatus(selectedUser) === 'BANNED' && <Ban size={14} />}
                      Banned
                    </button>
                  </div>
                </div>
              </div>

              <div className={clsx("bg-red-50/50 p-5 md:p-6 rounded-3xl space-y-3 md:space-y-4 border border-red-100", !canEditUser(selectedUser) && "opacity-50 pointer-events-none")}>
                <h5 className="font-black text-red-600 text-xs md:text-sm uppercase tracking-widest">Danger Zone</h5>
                <p className="text-[10px] md:text-xs text-gray-500 font-bold leading-relaxed">Deleting this account will permanently remove all associated data. This action cannot be undone.</p>
                <button 
                  onClick={() => handleDeleteUser(selectedUser._id)}
                  disabled={selectedUser.role === 'OWNER' || currentUserRole !== 'OWNER'}
                  className={clsx(
                    "w-full bg-white text-red-600 border-2 border-red-100 py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2",
                    (selectedUser.role === 'OWNER' || currentUserRole !== 'OWNER')
                      ? "opacity-50 cursor-not-allowed" 
                      : "hover:bg-red-600 hover:text-white hover:border-red-600"
                  )}
                >
                  <Trash2 size={18} /> Delete Account Permanently
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create User Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-[#1b3115]/60 backdrop-blur-sm z-[100] flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white rounded-t-[40px] md:rounded-[40px] w-full max-w-lg shadow-2xl relative animate-in fade-in slide-in-from-bottom-full md:zoom-in duration-500 max-h-[95vh] flex flex-col overflow-hidden">
            <div className="p-6 md:p-12 pt-8 flex-none relative z-10 bg-gradient-to-r from-[#2d4a22]/5 to-transparent border-b border-gray-100">
              <button onClick={() => setIsFormOpen(false)} className="absolute top-8 right-8 text-gray-400 hover:text-[#1b3115] bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"><X size={20} className="md:size-6"/></button>
              <h3 className="text-xl md:text-3xl font-black text-[#1b3115] tracking-tight">Create New User</h3>
              <p className="text-xs md:text-sm font-bold text-[#8c6b4f] mt-1">Fill in the user details</p>
            </div>
            <div className="flex-1 overflow-y-auto p-6 md:p-12 pt-6">
              <UserForm 
                onClose={() => setIsFormOpen(false)} 
                onSuccess={() => { setIsFormOpen(false); onRefresh(); }} 
                currentUserRole={currentUserRole}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}