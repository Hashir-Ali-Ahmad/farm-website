'use client';

import { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  User, 
  Calendar, 
  Filter,
  MoreVertical,
  ChevronDown,
  ExternalLink,
  ChevronRight,
  Package,
  X,
  Mail,
  Truck,
  Tag
} from 'lucide-react';
import { format } from 'date-fns';
import clsx from 'clsx';
import { Skeleton } from '@/components/ui/Skeleton';
import CustomSelect from '@/components/ui/CustomSelect';
import { io, Socket } from 'socket.io-client';
import { formatCurrency } from '@/lib/format';

interface Task {
  _id: string;
  title: string;
  description: string;
  assignedTo: {
    _id: string;
    name: string;
    image?: string;
  };
  assignedBy: {
    name: string;
  };
  orderId?: {
    _id: string;
    customerName: string;
  };
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
  customerDetails?: {
    name: string;
    contact: string;
    address: string;
  };
  createdAt: string;
}

interface Worker {
  _id: string;
  name: string;
  role: string;
}

export default function TasksTab() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<any>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'MEDIUM',
    dueDate: '',
  });

  useEffect(() => {
    fetchTasks();
    fetchWorkers();

    // Real-time socket listeners
    const socket: Socket = io();

    socket.on('task-update', (updatedTask: Task) => {
      setTasks(prev => {
        const exists = prev.find(t => t._id === updatedTask._id);
        if (exists) {
          return prev.map(t => t._id === updatedTask._id ? updatedTask : t);
        } else {
          return [updatedTask, ...prev];
        }
      });
    });

    socket.on('task-delete', (taskId: string) => {
      setTasks(prev => prev.filter(t => t._id !== taskId));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/tasks');
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchWorkers = async () => {
    try {
      const res = await fetch('/api/workers');
      if (res.ok) {
        const data = await res.json();
        setWorkers(data);
      }
    } catch (error) {
      console.error('Failed to fetch workers:', error);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowCreateModal(false);
        setFormData({ title: '', description: '', assignedTo: '', priority: 'MEDIUM', dueDate: '' });
        fetchTasks();
      }
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setTasks(prev => prev.filter(t => t._id !== id));
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'OPEN': return <AlertCircle className="text-blue-500" size={16} />;
      case 'IN_PROGRESS': return <Clock className="text-amber-500" size={16} />;
      case 'COMPLETED': return <CheckCircle2 className="text-green-500" size={16} />;
    }
  };

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'LOW': return 'bg-gray-100 text-gray-600';
      case 'MEDIUM': return 'bg-blue-50 text-blue-600';
      case 'HIGH': return 'bg-rose-50 text-rose-600';
    }
  };

  const handleViewOrder = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (res.ok) {
        const order = await res.json();
        setSelectedOrderDetails(order);
      }
    } catch (error) {
      console.error('Failed to fetch order:', error);
    }
  };

  const filteredTasks = tasks.filter(task => statusFilter === 'ALL' || task.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex gap-2">
            {['ALL', 'OPEN', 'IN_PROGRESS', 'COMPLETED'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={clsx(
                  "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                  statusFilter === status 
                    ? "bg-[#2d4a22] text-white shadow-md scale-105" 
                    : "text-gray-400 hover:bg-gray-50"
                )}
              >
                {status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center justify-center gap-2 bg-[#2d4a22] text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-[#2d4a22]/20 hover:scale-105 transition-all active:scale-95"
        >
          <Plus size={20} />
          Create Task
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm space-y-4">
              <Skeleton className="h-6 w-3/4 rounded-full" />
              <Skeleton className="h-20 w-full rounded-2xl" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-24 rounded-full" />
                <Skeleton className="h-8 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-gray-200">
          <ClipboardList size={48} className="mx-auto text-gray-200 mb-4" />
          <h3 className="text-lg font-bold text-gray-900">No tasks found</h3>
          <p className="text-gray-500">Assign some work to see it here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => (
            <div 
              key={task._id} 
              className="group bg-white rounded-[32px] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden relative"
            >
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <span className={clsx(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                    getPriorityColor(task.priority)
                  )}>
                    {task.priority} Priority
                  </span>
                  <button 
                    onClick={() => handleDeleteTask(task._id)}
                    className="p-2 text-gray-300 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <h3 className="text-lg font-black text-gray-900 mb-2 leading-tight group-hover:text-primary transition-colors">
                  {task.title}
                </h3>
                <p className="text-sm text-gray-500 mb-6 line-clamp-2">
                  {task.description}
                </p>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl">
                    <div className="h-8 w-8 rounded-full bg-white border border-gray-100 flex items-center justify-center text-primary font-bold overflow-hidden">
                      {task.assignedTo.image ? (
                        <img src={task.assignedTo.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <User size={16} />
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Assigned To</p>
                      <p className="text-xs font-bold text-gray-900">{task.assignedTo.name}</p>
                    </div>
                  </div>

                  {task.orderId && (
                    <button 
                      onClick={() => handleViewOrder(task.orderId!._id)}
                      className="w-full flex items-center gap-3 bg-[#2d4a22]/5 p-3 rounded-2xl border border-[#2d4a22]/5 hover:bg-[#2d4a22]/10 transition-colors text-left"
                    >
                      <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-[#2d4a22]">
                        <Package size={16} />
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-black text-[#2d4a22]/60 uppercase tracking-widest">Linked Order</p>
                        <p className="text-xs font-bold text-[#2d4a22]">{task.orderId.customerName}</p>
                      </div>
                      <ExternalLink size={14} className="text-[#2d4a22]/40" />
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 p-4 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-white rounded-lg shadow-sm">
                    {getStatusIcon(task.status)}
                  </div>
                  <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
                {task.dueDate && (
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <Calendar size={14} />
                    <span className="text-[10px] font-bold">
                      {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowCreateModal(false)} />
          <div className="bg-white rounded-[40px] w-full max-w-lg p-8 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-black text-gray-900 mb-6">Create New Task</h2>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block">Title</label>
                <input
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Task title..."
                  className="w-full px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block">Description</label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Details about the task..."
                  className="w-full px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none font-bold resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block">Assign To</label>
                  <CustomSelect
                    value={formData.assignedTo}
                    onChange={val => setFormData({ ...formData, assignedTo: val })}
                    options={[
                      { label: 'Select Worker', value: '' },
                      ...workers.map(w => ({ label: `${w.name} (${w.role})`, value: w._id }))
                    ]}
                  />
                </div>
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block">Priority</label>
                  <CustomSelect
                    value={formData.priority}
                    onChange={val => setFormData({ ...formData, priority: val })}
                    options={[
                      { label: 'Low', value: 'LOW' },
                      { label: 'Medium', value: 'MEDIUM' },
                      { label: 'High', value: 'HIGH' }
                    ]}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 block">Due Date</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/5 outline-none font-bold"
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-6 py-3 rounded-2xl font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-2xl font-bold bg-primary text-white shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all active:scale-95"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 bg-[#1b3115]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl relative animate-in fade-in zoom-in duration-300 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-8 pb-4 flex items-center justify-between border-b border-gray-100 shrink-0 bg-gradient-to-r from-[#2d4a22]/5 to-transparent">
               <div>
                 <h3 className="text-3xl font-black text-[#1b3115] tracking-tight">Order Details</h3>
                 <p className="text-sm font-bold text-[#8c6b4f] mt-1">Ref: #{selectedOrderDetails._id?.slice(-8)}</p>
               </div>
               <button onClick={() => setSelectedOrderDetails(null)} className="text-gray-400 hover:text-[#1b3115] bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"><X size={24}/></button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Customer Info Section */}
              <div className="bg-white border border-gray-100 p-6 rounded-[32px] space-y-4 shadow-sm">
                <h4 className="text-[10px] font-black text-[#2d4a22] uppercase tracking-widest flex items-center gap-2">
                  <User size={14} /> Customer Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-bold text-gray-400 mb-1 flex items-center gap-1.5"><User size={12}/> Full Name</p>
                    <p className="font-black text-gray-900">
                      {selectedOrderDetails.user?.name || selectedOrderDetails.customerName || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 mb-1 flex items-center gap-1.5"><Mail size={12}/> Email Address</p>
                    <p className="font-black text-gray-900 break-all">
                      {selectedOrderDetails.user?.email || selectedOrderDetails.customerEmail || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Shipping Details Section */}
              {selectedOrderDetails.shippingDetails && (
                <div className="bg-white border border-gray-100 p-6 rounded-[32px] space-y-4 shadow-sm">
                  <h4 className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest flex items-center gap-2">
                    <Truck size={14} /> Shipping Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs font-bold text-gray-400 mb-1">Recipient Name</p>
                      <p className="font-black text-gray-900">{selectedOrderDetails.shippingDetails.name}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 mb-1">Contact Number</p>
                      <p className="font-black text-gray-900">{selectedOrderDetails.shippingDetails.contact}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-xs font-bold text-gray-400 mb-1">Delivery Address</p>
                      <p className="font-black text-gray-900 leading-relaxed">{selectedOrderDetails.shippingDetails.address}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Order Status Section */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Calendar size={14} /> Order Date
                  </p>
                  <p className="font-black text-gray-900">{new Date(selectedOrderDetails.createdAt).toLocaleString()}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Tag size={14} /> Status
                  </p>
                  <span className="inline-block px-4 py-1.5 bg-[#2d4a22]/10 text-[#2d4a22] rounded-full text-xs font-black uppercase tracking-wider">
                    {selectedOrderDetails.status?.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-[#2d4a22] uppercase tracking-widest flex items-center gap-2">
                  <Package size={14} /> Order Items
                </h4>
                
                {/* Mobile View: Cards */}
                <div className="md:hidden space-y-3">
                  {selectedOrderDetails.items?.map((item: any, i: number) => (
                    <div key={i} className="bg-white border border-gray-100 p-4 rounded-2xl flex justify-between items-center shadow-sm">
                      <div>
                        <p className="font-bold text-gray-900 text-sm line-clamp-1">{item.product?.name || item.name}</p>
                        <p className="text-xs font-bold text-gray-400 mt-1">Qty: {String(item.quantity)}</p>
                      </div>
                      <p className="font-black text-[#1b3115] text-lg">{formatCurrency(item.price || 0)}</p>
                    </div>
                  ))}
                  <div className="bg-gradient-to-r from-[#2d4a22]/10 to-[#8c6b4f]/10 p-4 rounded-2xl flex justify-between items-center mt-4 border border-[#2d4a22]/10">
                    <span className="font-black text-[#1b3115] text-sm">Total</span>
                    <span className="font-black text-2xl text-[#1b3115]">{formatCurrency(selectedOrderDetails.totalAmount || 0)}</span>
                  </div>
                </div>

                {/* Desktop View: Table */}
                <div className="hidden md:block border border-gray-100 rounded-3xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#2d4a22]/5 text-[#2d4a22]/70 font-black text-[10px] uppercase tracking-widest border-b border-[#2d4a22]/10">
                      <tr>
                        <th className="px-6 py-4">Product</th>
                        <th className="px-6 py-4 text-center">Qty</th>
                        <th className="px-6 py-4 text-right">Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {selectedOrderDetails.items?.map((item: any, i: number) => (
                        <tr key={i}>
                          <td className="px-6 py-4 font-bold text-gray-900">{item.product?.name || item.name}</td>
                          <td className="px-6 py-4 text-center font-bold text-gray-500">{String(item.quantity)}</td>
                          <td className="px-6 py-4 text-right font-black text-[#1b3115]">{formatCurrency(item.price || 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gradient-to-r from-[#2d4a22]/5 to-[#8c6b4f]/5">
                      <tr>
                        <td colSpan={2} className="px-6 py-4 font-black text-[#1b3115]">Total</td>
                        <td className="px-6 py-4 text-right font-black text-2xl text-[#1b3115]">{formatCurrency(selectedOrderDetails.totalAmount || 0)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-gradient-to-r from-[#2d4a22]/5 to-[#8c6b4f]/5 p-6 rounded-[32px] flex justify-between items-center border border-[#2d4a22]/10">
                <div>
                  <p className="text-xs font-bold text-[#2d4a22]/60 mb-1 uppercase tracking-widest">Payment Status</p>
                  <p className={clsx(
                    "text-xl font-black uppercase tracking-wider",
                    selectedOrderDetails.paymentStatus === 'PAID' ? "text-[#2d4a22]" : "text-[#8c6b4f]"
                  )}>
                    {selectedOrderDetails.paymentStatus || 'UNPAID'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-[#2d4a22]/60 mb-1 uppercase tracking-widest">Amount Paid</p>
                  <p className="text-xl font-black text-[#1b3115]">{formatCurrency(selectedOrderDetails.amountPaid || 0)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

