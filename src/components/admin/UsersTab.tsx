import { useState, useMemo } from 'react';
import { Plus, User as UserIcon, Shield, Mail, X, Search, Filter, MoreVertical, Ban, Trash2, CheckCircle, Eye, Lock } from 'lucide-react';
import UserForm from './UserForm';
import { Skeleton } from '@/components/ui/Skeleton';
import CustomSelect from '@/components/ui/CustomSelect';
import clsx from 'clsx';
import { useSession } from 'next-auth/react';

// Extended User type for Admin
interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'OWNER' | 'ADMIN' | 'WHOLESALE' | 'RETAIL';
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

  // Check if the current admin can edit this user
  // Owners can edit everyone. Admins cannot edit other Admins or Owners.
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
      // Optimistic update handled by socket, but we also update local state just in case
      if (selectedUser?._id === userId) {
        setSelectedUser(prev => prev ? { ...prev, ...updates } : null);
      }
    } else {
      const errorData = await res.json();
      console.error('Update failed', errorData);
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
      console.error('Delete failed', errorData);
      alert(`Failed to delete user: ${errorData.error || 'Unknown error'}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
         <div>
           <h2 className="text-2xl font-black text-gray-900 tracking-tight">Community Management</h2>
           <p className="text-sm font-bold text-gray-400">
             {isLoading ? <Skeleton className="h-5 w-32" /> : `${filteredUsers.length} Users found`}
           </p>
         </div>
         <button onClick={() => setIsFormOpen(true)} className="bg-primary text-white px-6 py-3 rounded-2xl font-black text-sm hover:shadow-xl hover:shadow-primary/20 transition-all flex items-center gap-2 self-start">
           <Plus size={20}/> Create User
         </button>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="w-full bg-white border border-gray-100 p-4 pl-12 rounded-2xl outline-none focus:border-primary/30 transition-all font-bold text-sm"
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

      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead className="bg-gray-50/50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b">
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
                    <div className="flex flex-col items-center text-gray-400">
                      <Search size={48} className="mb-4 opacity-20" />
                      <p className="font-bold">No users found matching your criteria</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const status = getUserStatus(user);
                  return (
                    <tr key={user._id} className={clsx("hover:bg-gray-50/30 transition-colors", status === 'BANNED' && "opacity-60")}>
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
                          user.role === 'OWNER' ? 'bg-amber-100 text-amber-700' :
                          user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 
                          user.role === 'WHOLESALE' ? 'bg-blue-100 text-blue-700' : 
                          'bg-green-100 text-green-700'
                        }`}>
                          <Shield size={12} />
                          {user.role}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {status === 'ACTIVE' ? <CheckCircle size={12} /> : <Ban size={12} />}
                          {status}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-sm font-bold text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-8 py-5 text-right">
                        <button 
                          onClick={() => setSelectedUser(user)}
                          className="p-2.5 bg-gray-50 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all relative"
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
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-xl shadow-2xl relative animate-in fade-in zoom-in duration-300 overflow-hidden flex flex-col">
            <div className="p-8 md:p-12 pb-4 flex items-center justify-between">
               <h3 className="text-3xl font-black text-gray-900 tracking-tight">User Details</h3>
               <button onClick={() => setSelectedUser(null)} className="text-gray-400 hover:text-gray-900 bg-gray-50 p-2 rounded-full"><X size={24}/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 md:p-12 pt-4 space-y-8">
              {!canEditUser(selectedUser) && (
                <div className="bg-yellow-50 text-yellow-800 p-4 rounded-2xl text-sm font-bold flex items-center gap-2">
                  <Lock size={18} />
                  <span>Admin accounts cannot be modified here for security.</span>
                </div>
              )}

              <div className="flex items-center gap-6">
                <div className="h-24 w-24 rounded-[32px] bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden shadow-inner">
                  {selectedUser.image ? <img src={selectedUser.image} alt={selectedUser.name} className="h-full w-full object-cover" /> : <UserIcon size={48} />}
                </div>
                <div>
                  <h4 className="text-2xl font-black text-gray-900">{selectedUser.name || 'Unnamed User'}</h4>
                  <p className="text-gray-500 font-bold flex items-center gap-2"><Mail size={16}/> {selectedUser.email}</p>
                </div>
              </div>

              <div className={clsx("grid grid-cols-2 gap-6", !canEditUser(selectedUser) && "opacity-50 pointer-events-none")}>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Account Role</label>
                  <CustomSelect 
                    value={selectedUser.role} 
                    options={[
                      ...(currentUserRole === 'OWNER' ? [{ label: 'Owner', value: 'OWNER' }] : []),
                      ...(currentUserRole === 'OWNER' ? [{ label: 'Admin', value: 'ADMIN' }] : []),
                      { label: 'Wholesale', value: 'WHOLESALE' },
                      { label: 'Retail', value: 'RETAIL' }
                    ]} 
                    onChange={(val) => handleUpdateUser(selectedUser._id, { role: val as any })} 
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Account Status</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleUpdateUser(selectedUser._id, { status: 'ACTIVE' })}
                      disabled={selectedUser.role === 'OWNER'}
                      className={clsx(
                        "flex-1 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                        selectedUser.role === 'OWNER' ? "opacity-50 cursor-not-allowed bg-gray-50 text-gray-400" :
                        getUserStatus(selectedUser) === 'ACTIVE' 
                          ? "bg-green-600 text-white shadow-lg shadow-green-200 ring-4 ring-green-100" 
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

              <div className={clsx("bg-gray-50 p-6 rounded-3xl space-y-4", !canEditUser(selectedUser) && "opacity-50 pointer-events-none")}>
                <h5 className="font-black text-gray-900 text-sm uppercase tracking-widest">Danger Zone</h5>
                <p className="text-xs text-gray-500 font-bold leading-relaxed">Deleting this account will permanently remove all associated data. This action cannot be undone.</p>
                <button 
                  onClick={() => handleDeleteUser(selectedUser._id)}
                  disabled={selectedUser.role === 'OWNER' || currentUserRole !== 'OWNER'}
                  className={clsx(
                    "w-full bg-white text-red-600 border-2 border-red-50 py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2",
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

      {isFormOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl relative animate-in fade-in zoom-in duration-300 max-h-[95vh] flex flex-col overflow-hidden">
            <div className="p-8 md:p-12 pt-4 flex-none relative z-10 bg-white">
              <button onClick={() => setIsFormOpen(false)} className="absolute top-8 right-8 text-gray-400 hover:text-gray-900 bg-gray-50 p-2 rounded-full"><X size={24}/></button>
              <h3 className="text-3xl font-black text-gray-900 tracking-tight">Create New User</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-8 md:p-12 pt-4">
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