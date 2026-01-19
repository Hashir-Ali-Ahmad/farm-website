'use client';

import { useState, useEffect } from 'react';
import { Trash2, DollarSign, CheckCircle, Eye, X, Mail, User, Package, Calendar, Tag, Truck, Filter, ClipboardList } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import CustomSelect from '@/components/ui/CustomSelect';
import { ORDER_STATUSES } from '@/types';
import { Skeleton } from '@/components/ui/Skeleton';
import PaymentModal from './PaymentModal';
import clsx from 'clsx';
import { useSession } from 'next-auth/react';

interface OrdersTabProps {
  orders: any[];
  isLoading?: boolean;
  onUpdateStatus: (orderId: string, status: string) => void;
  onDelete: (orderId: string) => void;
  onRefresh?: () => void;
}

export default function OrdersTab({ orders, isLoading = false, onUpdateStatus, onDelete, onRefresh }: OrdersTabProps) {
  const [selectedOrderForPayment, setSelectedOrderForPayment] = useState<any>(null);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<any>(null);
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrderForTask, setSelectedOrderForTask] = useState<any>(null);
  const [workers, setWorkers] = useState<any[]>([]);
  const { data: session } = useSession();
  const currentUserRole = (session?.user as any)?.role || 'RETAIL';

  // Task form state
  const [taskFormData, setTaskFormData] = useState({
    workerId: '',
    priority: 'MEDIUM'
  });

  const filteredOrders = orders.filter(order => {
    const matchesPayment = paymentFilter === 'ALL' || (order.paymentStatus || 'UNPAID') === paymentFilter;
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    return matchesPayment && matchesStatus;
  });

  useEffect(() => {
    fetch('/api/workers').then(res => res.json()).then(setWorkers);
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {/* Mobile Skeleton */}
        <div className="grid grid-cols-1 gap-4 lg:hidden">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4">
              <div className="flex justify-between items-start">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-8 w-8 rounded-lg" />
              </div>
              <div className="flex justify-between items-center">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-20" />
              </div>
              <div className="pt-4 border-t border-gray-50">
                 <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Skeleton */}
        <div className="hidden lg:block bg-white rounded-[32px] shadow-sm border border-gray-100">
          <table className="w-full text-left">
            <thead className="bg-[#2d4a22]/5 text-[#2d4a22]/60 font-black text-[10px] uppercase tracking-widest border-b border-[#2d4a22]/10">
              <tr><th className="px-8 py-5">Order ID</th><th className="px-8 py-5">Status</th><th className="px-8 py-5">Payment</th><th className="px-8 py-5 text-center">Total</th><th className="px-8 py-5 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-8 py-5"><Skeleton className="h-4 w-20" /></td>
                  <td className="px-8 py-5"><Skeleton className="h-6 w-24 rounded-full" /></td>
                  <td className="px-8 py-5"><Skeleton className="h-6 w-24 rounded-full" /></td>
                  <td className="px-8 py-5 text-center"><Skeleton className="h-6 w-16 mx-auto" /></td>
                  <td className="px-8 py-5 text-right">
                     <div className="flex items-center justify-end gap-3">
                        <Skeleton className="h-10 w-48 rounded-xl" />
                        <Skeleton className="h-9 w-9 rounded-xl" />
                     </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-5 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 text-[#2d4a22]">
          <Filter size={18} />
          <span className="text-xs font-black uppercase tracking-widest">Filters</span>
        </div>
        <div className="flex-1">
          <CustomSelect
            value={statusFilter}
            options={[{ label: 'All Statuses', value: 'ALL' }, ...ORDER_STATUSES.map(s => ({ label: s.replace(/_/g, ' '), value: s }))] }
            onChange={setStatusFilter}
          />
        </div>
        <div className="flex-1">
          <CustomSelect
            value={paymentFilter}
            options={[
              { label: 'All Payment States', value: 'ALL' },
              { label: 'Paid', value: 'PAID' },
              { label: 'Partial', value: 'PARTIAL' },
              { label: 'Unpaid', value: 'UNPAID' }
            ]}
            onChange={setPaymentFilter}
          />
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {filteredOrders.map((order: any) => (
          <div key={order._id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4 hover:shadow-lg hover:border-[#2d4a22]/20 transition-all duration-300">
            <div className="flex justify-between items-start">
              <p className="font-mono text-xs font-bold text-[#8c6b4f]">#{order._id.slice(-6)}</p>
              <div className="flex gap-2">
                <button onClick={() => setSelectedOrderDetails(order)} className="text-[#2d4a22] p-2 hover:bg-[#2d4a22]/10 rounded-xl transition-colors"><Eye size={18} /></button>
                <button 
                  onClick={() => setSelectedOrderForTask(order)}
                  className="text-amber-600 p-2 hover:bg-amber-50 rounded-xl transition-colors"
                  title="Forward to Worker"
                >
                  <ClipboardList size={18} />
                </button>
                <button 
                  onClick={() => onDelete(order._id)} 
                  disabled={currentUserRole !== 'OWNER'}
                  className={clsx(
                    "p-2 rounded-xl transition-colors",
                    currentUserRole === 'OWNER' ? "text-red-400 hover:bg-red-50" : "text-gray-300 cursor-not-allowed"
                  )}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black uppercase tracking-tighter bg-[#2d4a22]/10 text-[#2d4a22] px-3 py-1.5 rounded-full">{order.status.replace(/_/g, ' ')}</span>
              <p className="text-lg font-black text-[#1b3115]">{formatCurrency(order.totalAmount)}</p>
            </div>
            <div className="flex justify-between items-center bg-[#fdfcf8] p-3 rounded-2xl border border-gray-100">
               <span className={clsx(
                 "text-[10px] font-black uppercase tracking-wider flex items-center gap-1",
                 order.paymentStatus === 'PAID' ? "text-[#2d4a22]" : order.paymentStatus === 'PARTIAL' ? "text-[#8c6b4f]" : "text-red-500"
               )}>
                 {order.paymentStatus === 'PAID' && <CheckCircle size={12} />}
                 {order.paymentStatus || 'UNPAID'}
               </span>
               {order.paymentStatus !== 'PAID' && (
                 <button 
                   onClick={() => setSelectedOrderForPayment(order)}
                   className="text-[10px] font-bold bg-[#2d4a22] text-white px-4 py-2 rounded-xl shadow-sm hover:bg-[#1b3115] transition-colors flex items-center gap-1"
                 >
                   <DollarSign size={12} /> Record Payment
                 </button>
               )}
            </div>
            <div className="pt-4 border-t border-gray-100">
               <CustomSelect value={order.status} options={ORDER_STATUSES} onChange={(val) => onUpdateStatus(order._id, val)} />
            </div>
          </div>
        ))}
        {filteredOrders.length === 0 && (
          <div className="text-center py-12 bg-white rounded-3xl border border-gray-100">
            <Package size={48} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-400 font-bold">No orders match your filters.</p>
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#2d4a22]/5 text-[#2d4a22]/70 font-black text-[10px] uppercase tracking-widest border-b border-[#2d4a22]/10">
            <tr>
              <th className="px-8 py-5">Order ID</th>
              <th className="px-8 py-5">Status</th>
              <th className="px-8 py-5">Payment</th>
              <th className="px-8 py-5 text-center">Total</th>
              <th className="px-8 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredOrders.map((order: any) => (
              <tr key={order._id} className="hover:bg-[#fdfcf8] transition-colors group">
                <td className="px-8 py-5 font-mono text-sm font-bold text-[#8c6b4f]">#{order._id.slice(-6)}</td>
                <td className="px-8 py-5">
                  <span className="text-[10px] font-black uppercase px-4 py-1.5 bg-[#2d4a22]/10 text-[#2d4a22] rounded-full">{order.status.replace(/_/g, ' ')}</span>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-3">
                    <span className={clsx(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                      order.paymentStatus === 'PAID' ? "bg-[#2d4a22]/10 text-[#2d4a22]" : 
                      order.paymentStatus === 'PARTIAL' ? "bg-[#8c6b4f]/10 text-[#8c6b4f]" : 
                      "bg-red-50 text-red-600"
                    )}>
                      {order.paymentStatus === 'PAID' && <CheckCircle size={12} />}
                      {order.paymentStatus || 'UNPAID'}
                    </span>
                    {order.paymentStatus !== 'PAID' && (
                      <button 
                        onClick={() => setSelectedOrderForPayment(order)}
                        className="p-1.5 bg-[#2d4a22]/10 text-[#2d4a22] rounded-lg hover:bg-[#2d4a22] hover:text-white transition-colors"
                      >
                        <DollarSign size={16} />
                      </button>
                    )}
                  </div>
                </td>
                <td className="px-8 py-5 font-black text-center text-[#1b3115]">{formatCurrency(order.totalAmount)}</td>
                <td className="px-8 py-5 text-right">
                   <div className="flex items-center justify-end gap-3">
                      <CustomSelect value={order.status} options={ORDER_STATUSES} onChange={(val) => onUpdateStatus(order._id, val)} className="w-48" />
                      <button onClick={() => setSelectedOrderDetails(order)} className="p-2.5 text-[#2d4a22] hover:text-white hover:bg-[#2d4a22] rounded-xl transition-all" title="View Details"><Eye size={18}/></button>
                      <button 
                        onClick={() => setSelectedOrderForTask(order)}
                        className="p-2.5 text-amber-600 hover:text-white hover:bg-amber-500 rounded-xl transition-all"
                        title="Forward to Worker"
                      >
                        <ClipboardList size={18} />
                      </button>
                      <button 
                        onClick={() => onDelete(order._id)} 
                        disabled={currentUserRole !== 'OWNER'}
                        className={clsx(
                          "p-2.5 rounded-xl transition-all",
                          currentUserRole === 'OWNER' ? "text-red-400 hover:text-white hover:bg-red-500" : "text-gray-300 cursor-not-allowed"
                        )}
                        title={currentUserRole === 'OWNER' ? "Delete Order" : "Only Owners can delete orders"}
                      >
                        <Trash2 size={18}/>
                      </button>
                   </div>
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-12">
                  <Package size={48} className="mx-auto text-gray-200 mb-4" />
                  <p className="text-gray-400 font-bold">No orders match your filters.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedOrderForPayment && (
        <PaymentModal 
          order={selectedOrderForPayment} 
          onClose={() => setSelectedOrderForPayment(null)} 
          onSuccess={() => {
            if (onRefresh) onRefresh();
            setSelectedOrderForPayment(null);
          }} 
        />
      )}

      {/* Order Details Modal */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 bg-[#1b3115]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl relative animate-in fade-in zoom-in duration-300 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-8 pb-4 flex items-center justify-between border-b border-gray-100 shrink-0 bg-gradient-to-r from-[#2d4a22]/5 to-transparent">
               <div>
                 <h3 className="text-3xl font-black text-[#1b3115] tracking-tight">Order Details</h3>
                 <p className="text-sm font-bold text-[#8c6b4f] mt-1">Ref: #{selectedOrderDetails._id}</p>
               </div>
               <button onClick={() => setSelectedOrderDetails(null)} className="text-gray-400 hover:text-[#1b3115] bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"><X size={24}/></button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Customer Info Section */}
              <div className="bg-[#fdfcf8] p-6 rounded-[32px] border border-gray-100 space-y-4">
                <h4 className="text-[10px] font-black text-[#2d4a22] uppercase tracking-widest flex items-center gap-2">
                  <User size={14} /> Customer Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-bold text-gray-400 mb-1">Full Name</p>
                    <p className="font-black text-gray-900">
                      {selectedOrderDetails.user?.name || selectedOrderDetails.customerName || 'Deleted User'}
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
                    {selectedOrderDetails.status.replace(/_/g, ' ')}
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
                  {selectedOrderDetails.items.map((item: any, i: number) => (
                    <div key={i} className="bg-white border border-gray-100 p-4 rounded-2xl flex justify-between items-center shadow-sm">
                      <div>
                        <p className="font-bold text-gray-900 text-sm line-clamp-1">{item.name}</p>
                        <p className="text-xs font-bold text-gray-400 mt-1">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-black text-[#1b3115] text-lg">{formatCurrency(item.price)}</p>
                    </div>
                  ))}
                  <div className="bg-gradient-to-r from-[#2d4a22]/10 to-[#8c6b4f]/10 p-4 rounded-2xl flex justify-between items-center mt-4 border border-[#2d4a22]/10">
                    <span className="font-black text-[#1b3115] text-sm">Total</span>
                    <span className="font-black text-2xl text-[#1b3115]">{formatCurrency(selectedOrderDetails.totalAmount)}</span>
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
                      {selectedOrderDetails.items.map((item: any, i: number) => (
                        <tr key={i}>
                          <td className="px-6 py-4 font-bold text-gray-900">{item.name}</td>
                          <td className="px-6 py-4 text-center font-bold text-gray-500">{item.quantity}</td>
                          <td className="px-6 py-4 text-right font-black text-[#1b3115]">{formatCurrency(item.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gradient-to-r from-[#2d4a22]/5 to-[#8c6b4f]/5">
                      <tr>
                        <td colSpan={2} className="px-6 py-4 font-black text-[#1b3115]">Total</td>
                        <td className="px-6 py-4 text-right font-black text-2xl text-[#1b3115]">{formatCurrency(selectedOrderDetails.totalAmount)}</td>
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
      {/* Forward Task Modal */}
      {selectedOrderForTask && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#1b3115]/40 backdrop-blur-sm" onClick={() => setSelectedOrderForTask(null)} />
          <div className="bg-white rounded-[40px] w-full max-w-lg p-8 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <h2 className="text-2xl font-black text-[#1b3115] mb-2 tracking-tight">Forward to Worker</h2>
            <p className="text-sm font-bold text-[#8c6b4f] mb-6">Assign task for Order #{selectedOrderForTask._id.slice(-6)}</p>
            
            <form onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const data = {
                title: formData.get('title'),
                description: formData.get('description'),
                assignedTo: taskFormData.workerId,
                priority: taskFormData.priority,
                orderId: selectedOrderForTask._id,
                customerDetails: {
                  name: selectedOrderForTask.shippingDetails?.name || selectedOrderForTask.customerName || 'N/A',
                  contact: selectedOrderForTask.shippingDetails?.contact || 'N/A',
                  address: selectedOrderForTask.shippingDetails?.address || 'N/A',
                },
                orderDetails: {
                  items: selectedOrderForTask.items.map((item: any) => ({
                    name: item.product?.name || item.name || 'Unknown Product',
                    quantity: item.quantity,
                    price: item.price,
                  })),
                  totalAmount: selectedOrderForTask.totalAmount,
                  amountPaid: selectedOrderForTask.amountPaid || 0,
                  amountPending: selectedOrderForTask.totalAmount - (selectedOrderForTask.amountPaid || 0),
                  paymentStatus: selectedOrderForTask.paymentStatus || 'UNPAID',
                }
              };
              
              console.log('Forwarding order to worker - data:', data);
              
              try {
                const res = await fetch('/api/tasks', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(data),
                });
                
                if (res.ok) {
                  setSelectedOrderForTask(null);
                  if (onRefresh) onRefresh();
                }
              } catch (err) {
                console.error('Failed to forward task:', err);
              }
            }} className="space-y-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Task Title</label>
                <input
                  name="title"
                  required
                  defaultValue={`Deliver to ${selectedOrderForTask.shippingDetails?.name || selectedOrderForTask.customerName || 'Customer'}`}
                  className="w-full px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white focus:border-[#2d4a22] outline-none font-bold"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Assign To</label>
                  <CustomSelect
                    value={taskFormData.workerId}
                    onChange={(val) => setTaskFormData(prev => ({ ...prev, workerId: val }))}
                    options={[
                      { label: 'Select Worker', value: '' },
                      ...workers.map((w: any) => ({ label: w.name, value: w._id }))
                    ]}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Priority</label>
                  <CustomSelect
                    value={taskFormData.priority}
                    onChange={(val) => setTaskFormData(prev => ({ ...prev, priority: val }))}
                    options={[
                      { label: 'Low', value: 'LOW' },
                      { label: 'Medium', value: 'MEDIUM' },
                      { label: 'High', value: 'HIGH' }
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Special Instructions</label>
                <textarea
                  name="description"
                  rows={3}
                  placeholder="e.g. Bring payment, check quality..."
                  className="w-full px-5 py-3 rounded-2xl bg-gray-50 border border-gray-100 focus:bg-white outline-none font-bold resize-none"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedOrderForTask(null)}
                  className="flex-1 px-6 py-3 rounded-2xl font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 rounded-2xl font-bold bg-amber-500 text-white shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition-all active:scale-95"
                >
                  Forward Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
