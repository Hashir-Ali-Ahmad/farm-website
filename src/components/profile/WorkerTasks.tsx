'use client';

import { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Phone, 
  MapPin, 
  User, 
  Calendar,
  ChevronRight,
  Loader2,
  Package,
  Eye,
  X
} from 'lucide-react';
import { format } from 'date-fns';
import clsx from 'clsx';
import { io, Socket } from 'socket.io-client';

interface Task {
  _id: string;
  title: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
  customerDetails?: {
    name: string;
    contact: string;
    address: string;
  };
  orderDetails?: {
    items: Array<{ name: string; quantity: number; price: number }>;
    totalAmount: number;
    amountPaid: number;
    amountPending: number;
    paymentStatus: string;
  };
  orderId?: any;
  createdAt: string;
}

export default function WorkerTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'IN_PROGRESS' | 'COMPLETED'>('ALL');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchTasks();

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
      const res = await fetch('/api/tasks?mine=true');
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

  const updateTaskStatus = async (taskId: string, newStatus: string) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const updatedTask = await res.json();
        setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus as any } : t));
        // Update selectedTask if it's this one
        if (selectedTask && selectedTask._id === taskId) {
          setSelectedTask({ ...selectedTask, status: newStatus as any });
        }
      }
    } catch (error) {
      console.error('Failed to update task:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredTasks = tasks.filter(t => filter === 'ALL' || t.status === filter);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[40px] border border-gray-100 shadow-sm">
        <Loader2 className="h-10 w-10 text-[#2d4a22] animate-spin mb-4" />
        <p className="text-sm font-bold text-gray-400">Loading your tasks...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Filter */}
      <div className="bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm space-y-8">
        <div className="text-center md:text-left">
          <h3 className="text-3xl font-black text-[#1b3115] tracking-tight">Assigned Tasks</h3>
          <p className="text-sm font-bold text-[#8c6b4f] mt-1">Managing {filteredTasks.length} active tasks</p>
        </div>
        
        <div className="flex justify-center">
          <div className="inline-flex bg-[#fdfcf8] p-1.5 rounded-[24px] border border-gray-100 shadow-inner w-full md:w-auto overflow-x-auto no-scrollbar">
            {['ALL', 'OPEN', 'IN_PROGRESS', 'COMPLETED'].map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s as any)}
                className={clsx(
                  "px-6 py-3 rounded-[20px] text-[10px] font-black transition-all shrink-0 uppercase tracking-widest flex items-center gap-2",
                  filter === s 
                    ? "bg-[#2d4a22] text-white shadow-lg shadow-[#2d4a22]/20 scale-[1.02]" 
                    : "text-[#8c6b4f]/60 hover:text-[#2d4a22] hover:bg-white"
                )}
              >
                {s === 'OPEN' && <AlertCircle size={12}/>}
                {s === 'IN_PROGRESS' && <Clock size={12}/>}
                {s === 'COMPLETED' && <CheckCircle2 size={12}/>}
                {s.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-gray-200">
          <ClipboardList size={48} className="mx-auto text-gray-200 mb-4" />
          <h3 className="text-lg font-bold text-gray-900">All clear!</h3>
          <p className="text-gray-500">No active tasks found in this category.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => (
            <div 
              key={task._id} 
              className="group bg-white rounded-[32px] border border-gray-100 shadow-sm hover:shadow-2xl hover:border-[#2d4a22]/20 transition-all duration-500 overflow-hidden"
            >
              <div className="p-8">
                {/* Header Row: Status + Title + Priority */}
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div className="flex flex-wrap gap-2">
                    <div className={clsx(
                      "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5",
                      task.status === 'OPEN' ? "bg-blue-50 text-blue-600" :
                      task.status === 'IN_PROGRESS' ? "bg-amber-50 text-amber-600" :
                      "bg-[#2d4a22]/10 text-[#2d4a22]"
                    )}>
                      {task.status === 'OPEN' ? <AlertCircle size={10}/> :
                       task.status === 'IN_PROGRESS' ? <Clock size={10}/> :
                       <CheckCircle2 size={10}/>}
                      {task.status.replace('_', ' ')}
                    </div>
                    <div className={clsx(
                      "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest",
                      task.priority === 'LOW' ? "bg-gray-50 text-gray-400" :
                      task.priority === 'MEDIUM' ? "bg-indigo-50 text-indigo-500" :
                      "bg-rose-50 text-rose-500"
                    )}>
                      {task.priority} Priority
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setSelectedTask(task)}
                    className="p-3 bg-[#fdfcf8] text-[#8c6b4f]/40 hover:text-[#2d4a22] hover:bg-[#2d4a22]/10 rounded-2xl transition-all shadow-sm group-hover:scale-110 active:scale-95"
                  >
                    <Eye size={20} />
                  </button>
                </div>

                <div className="mb-6">
                  <h4 className="text-xl font-black text-[#1b3115] mb-2 leading-tight group-hover:translate-x-1 transition-transform inline-block">
                    {task.title}
                  </h4>
                  <p className="text-sm font-bold text-[#8c6b4f]/70 line-clamp-2 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                {/* Info Grid */}
                {task.customerDetails && (
                  <div className="grid grid-cols-1 gap-3 mb-8">
                    <div className="flex items-center gap-4 bg-[#fdfcf8] p-4 rounded-2xl border border-gray-50/50">
                      <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-[#2d4a22] shadow-sm">
                        <User size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-black text-[#8c6b4f]/50 uppercase tracking-widest">Customer</p>
                        <p className="font-bold text-[#1b3115] truncate">{task.customerDetails.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 bg-[#fdfcf8] p-4 rounded-2xl border border-gray-50/50">
                      <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-[#2d4a22] shadow-sm">
                        <MapPin size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-black text-[#8c6b4f]/50 uppercase tracking-widest">Location</p>
                        <p className="font-bold text-[#1b3115] truncate">{task.customerDetails.address}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer Actions */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                  <div className="flex items-center gap-2 text-[#8c6b4f]/60 font-black text-[10px] uppercase tracking-widest">
                    <Calendar size={14} />
                    {task.dueDate ? `Due ${format(new Date(task.dueDate), 'MMM d')}` : 'No deadline'}
                  </div>

                  {task.status === 'OPEN' && (
                    <button 
                      onClick={() => updateTaskStatus(task._id, 'IN_PROGRESS')}
                      disabled={isUpdating}
                      className="px-8 py-3.5 rounded-2xl bg-[#2d4a22] text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-[#2d4a22]/20 hover:scale-[1.05] hover:bg-[#1b3115] active:scale-95 transition-all disabled:opacity-50"
                    >
                      Start Task
                    </button>
                  )}
                  {task.status === 'IN_PROGRESS' && (
                    <button 
                      onClick={() => updateTaskStatus(task._id, 'COMPLETED')}
                      disabled={isUpdating}
                      className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-green-500/20 hover:scale-[1.05] active:scale-95 transition-all disabled:opacity-50"
                    >
                      Complete
                    </button>
                  )}
                  {task.status === 'COMPLETED' && (
                    <div className="px-6 py-3 rounded-2xl bg-[#2d4a22]/5 text-[#2d4a22] font-black text-[10px] uppercase tracking-widest border border-[#2d4a22]/10 flex items-center gap-2">
                      <CheckCircle2 size={14} className="animate-bounce" />
                      Task Complete
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#1b3115]/60 backdrop-blur-md" onClick={() => setSelectedTask(null)} />
          <div className="bg-white rounded-[40px] w-full max-w-xl shadow-2xl relative animate-in fade-in zoom-in-95 duration-300 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-8 pb-6 border-b border-gray-100 bg-gradient-to-r from-[#2d4a22]/5 to-transparent flex items-start justify-between gap-6">
              <div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={clsx(
                    "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest",
                    selectedTask.priority === 'LOW' ? "bg-gray-100 text-gray-500" :
                    selectedTask.priority === 'MEDIUM' ? "bg-indigo-50 text-indigo-500" :
                    "bg-rose-50 text-rose-500"
                  )}>
                    {selectedTask.priority} Priority
                  </span>
                  <div className={clsx(
                    "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5",
                    selectedTask.status === 'OPEN' ? "bg-blue-50 text-blue-600" :
                    selectedTask.status === 'IN_PROGRESS' ? "bg-amber-50 text-amber-600" :
                    "bg-[#2d4a22]/10 text-[#2d4a22]"
                  )}>
                    {selectedTask.status === 'OPEN' ? <AlertCircle size={10}/> :
                     selectedTask.status === 'IN_PROGRESS' ? <Clock size={10}/> :
                     <CheckCircle2 size={10}/>}
                    {selectedTask.status.replace('_', ' ')}
                  </div>
                </div>
                <h3 className="text-2xl font-black text-[#1b3115] tracking-tight leading-tight">
                  {selectedTask.title}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedTask(null)}
                className="p-3 text-gray-400 hover:text-[#1b3115] bg-gray-100 hover:bg-gray-200 rounded-full transition-all shrink-0"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 space-y-8 overflow-y-auto no-scrollbar">
              {/* Description */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-[#8c6b4f]/50 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <ClipboardList size={14} /> Task Description
                </h4>
                <div className="text-sm font-bold text-[#1b3115]/80 leading-relaxed bg-[#fdfcf8] p-6 rounded-[24px] border border-gray-100/50 shadow-sm italic">
                  "{selectedTask.description || 'No detailed instructions provided.'}"
                </div>
              </div>

              {/* Grid for Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Customer Info */}
                {selectedTask.customerDetails && (
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-black text-[#8c6b4f]/50 uppercase tracking-widest ml-1 flex items-center gap-2">
                      <User size={14} /> Customer Details
                    </h4>
                    <div className="bg-[#fdfcf8] p-5 rounded-[24px] border border-gray-100 space-y-4 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center text-[#2d4a22]">
                          <User size={14} />
                        </div>
                        <span className="text-sm font-black text-[#1b3115]">{selectedTask.customerDetails.name}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[#2d4a22] hover:text-[#1b3115] transition-colors cursor-pointer group">
                        <div className="w-8 h-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center shadow-sm">
                          <Phone size={14} />
                        </div>
                        <span className="text-sm font-black underline decoration-2 decoration-[#2d4a22]/20 underline-offset-4">{selectedTask.customerDetails.contact}</span>
                      </div>
                      <div className="flex items-start gap-3 pt-2 border-t border-gray-50">
                        <div className="w-8 h-8 rounded-lg bg-white border border-gray-100 flex items-center justify-center text-[#2d4a22] mt-0.5">
                          <MapPin size={14} />
                        </div>
                        <span className="text-xs font-bold text-[#8c6b4f] leading-relaxed">{selectedTask.customerDetails.address}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Task Schedule */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-[#8c6b4f]/50 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Clock size={14} /> Schedule
                  </h4>
                  <div className="bg-[#fdfcf8] p-5 rounded-[24px] border border-gray-100 space-y-4 shadow-sm h-full">
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm">
                        <Calendar size={20} className="text-[#2d4a22]" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-[#8c6b4f]/50 uppercase tracking-widest">Due Date</p>
                        <p className="font-black text-[#1b3115]">
                          {selectedTask.dueDate ? format(new Date(selectedTask.dueDate), 'MMMM do, yyyy') : 'No Deadline'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 pt-4 border-t border-gray-50">
                      <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm">
                        <Calendar size={20} className="text-[#8c6b4f]/40" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-[#8c6b4f]/50 uppercase tracking-widest">Created On</p>
                        <p className="font-bold text-[#8c6b4f]">
                          {format(new Date(selectedTask.createdAt), 'MMM d, h:mm a')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Details - Full Width */}
              {selectedTask.orderDetails && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-[#8c6b4f]/50 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Package size={14} /> Linked Order Details
                  </h4>
                  <div className="bg-[#fdfcf8] rounded-[24px] border border-gray-100 overflow-hidden shadow-sm">
                    {/* Products List */}
                    <div className="p-6 space-y-3 bg-white">
                      {selectedTask.orderDetails.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center group/item hover:translate-x-1 transition-transform">
                          <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#2d4a22]/30" />
                            <span className="text-sm font-black text-[#1b3115]">
                              {item.name} <span className="text-[#8c6b4f]/40 font-bold ml-1">× {item.quantity}</span>
                            </span>
                          </div>
                          <span className="text-sm font-black text-[#2d4a22]">Rs {(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                    
                    {/* Payment Summary */}
                    <div className="p-6 pt-0 bg-[#fdfcf8] border-t border-gray-50">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4">
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-[#8c6b4f]/40 uppercase tracking-widest">Total</p>
                          <p className="font-black text-[#1b3115] text-sm">Rs {(selectedTask.orderDetails.totalAmount || 0).toLocaleString()}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-green-600/60 uppercase tracking-widest">Received</p>
                          <p className="font-black text-green-600 text-sm font-inter">Rs {(selectedTask.orderDetails.amountPaid || 0).toLocaleString()}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[9px] font-black text-rose-600/60 uppercase tracking-widest">Pending</p>
                          <p className="font-black text-rose-600 text-sm">Rs {(selectedTask.orderDetails.amountPending || 0).toLocaleString()}</p>
                        </div>
                        <div className="flex flex-col justify-center">
                          <span className={clsx(
                            "px-3 py-1.5 rounded-xl text-[9px] font-black uppercase text-center shadow-sm",
                            selectedTask.orderDetails.paymentStatus === 'PAID' ? "bg-green-500 text-white" :
                            selectedTask.orderDetails.paymentStatus === 'PARTIAL' ? "bg-amber-500 text-white" :
                            "bg-rose-500 text-white"
                          )}>
                            {selectedTask.orderDetails.paymentStatus}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-8 pt-6 border-t border-gray-100 bg-white/80 backdrop-blur-sm flex gap-4">
              {selectedTask.status === 'OPEN' && (
                <button 
                  onClick={async () => {
                    await updateTaskStatus(selectedTask._id, 'IN_PROGRESS');
                    setSelectedTask(null);
                  }}
                  disabled={isUpdating}
                  className="flex-1 py-4.5 rounded-[24px] bg-[#2d4a22] text-white font-black text-xs uppercase tracking-widest shadow-2xl shadow-[#2d4a22]/40 hover:scale-[1.02] hover:bg-[#1b3115] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isUpdating ? <Loader2 size={16} className="animate-spin" /> : <Clock size={16} />}
                  Start Task Now
                </button>
              )}
              {selectedTask.status === 'IN_PROGRESS' && (
                <button 
                  onClick={async () => {
                    await updateTaskStatus(selectedTask._id, 'COMPLETED');
                    setSelectedTask(null);
                  }}
                  disabled={isUpdating}
                  className="flex-1 py-4.5 rounded-[24px] bg-gradient-to-r from-green-500 to-emerald-600 text-white font-black text-xs uppercase tracking-widest shadow-2xl shadow-green-500/40 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isUpdating ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                  Complete Task
                </button>
              )}
              {selectedTask.status === 'COMPLETED' && (
                <div className="flex-1 py-4.5 rounded-[24px] bg-[#2d4a22]/5 text-[#2d4a22] font-black text-xs uppercase tracking-widest text-center border border-[#2d4a22]/10 flex items-center justify-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#2d4a22] text-white flex items-center justify-center shadow-lg animate-bounce">
                    <CheckCircle2 size={18} />
                  </div>
                  Great Job! Task Completed
                </div>
              )}
              <button 
                onClick={() => setSelectedTask(null)}
                className="px-8 py-4.5 rounded-[24px] bg-[#fdfcf8] border border-gray-100 text-[#8c6b4f] font-black text-xs uppercase tracking-widest hover:bg-white hover:border-[#2d4a22]/20 transition-all shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
