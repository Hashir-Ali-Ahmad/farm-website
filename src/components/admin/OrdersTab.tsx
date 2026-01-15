import { useState } from 'react';
import { Trash2, DollarSign, CheckCircle, Eye, X, Mail, User, Package, Calendar, Tag, Truck } from 'lucide-react';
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
  const { data: session } = useSession();
  const currentUserRole = (session?.user as any)?.role || 'RETAIL';

  const filteredOrders = orders.filter(order => {
    const matchesPayment = paymentFilter === 'ALL' || (order.paymentStatus || 'UNPAID') === paymentFilter;
    const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter;
    return matchesPayment && matchesStatus;
  });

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
            <thead className="bg-gray-50/50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b">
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
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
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

      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {filteredOrders.map((order: any) => (
          <div key={order._id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4">
            <div className="flex justify-between items-start">
              <p className="font-mono text-xs font-bold text-gray-400">#{order._id.slice(-6)}</p>
              <div className="flex gap-2">
                <button onClick={() => setSelectedOrderDetails(order)} className="text-green-400 p-2 hover:bg-green-50 rounded-lg"><Eye size={18} /></button>
                <button 
                  onClick={() => onDelete(order._id)} 
                  disabled={currentUserRole !== 'OWNER'}
                  className={clsx(
                    "p-2 rounded-lg transition-colors",
                    currentUserRole === 'OWNER' ? "text-red-400 hover:bg-red-50" : "text-gray-300 cursor-not-allowed"
                  )}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black uppercase tracking-tighter bg-gray-50 px-3 py-1 rounded-full">{order.status.replace(/_/g, ' ')}</span>
              <p className="text-lg font-black text-primary-dark">{formatCurrency(order.totalAmount)}</p>
            </div>
            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-xl">
               <span className={clsx(
                 "text-[10px] font-black uppercase tracking-wider flex items-center gap-1",
                 order.paymentStatus === 'PAID' ? "text-green-600" : order.paymentStatus === 'PARTIAL' ? "text-orange-600" : "text-red-600"
               )}>
                 {order.paymentStatus === 'PAID' && <CheckCircle size={12} />}
                 {order.paymentStatus || 'UNPAID'}
               </span>
               {order.paymentStatus !== 'PAID' && (
                 <button 
                   onClick={() => setSelectedOrderForPayment(order)}
                   className="text-[10px] font-bold bg-green-600 text-white px-3 py-1.5 rounded-lg shadow-sm hover:bg-green-700 transition-colors flex items-center gap-1"
                 >
                   <DollarSign size={12} /> Pay
                 </button>
               )}
            </div>
            <div className="pt-4 border-t border-gray-50">
               <CustomSelect value={order.status} options={ORDER_STATUSES} onChange={(val) => onUpdateStatus(order._id, val)} />
            </div>
          </div>
        ))}
        {filteredOrders.length === 0 && (
          <div className="text-center py-12 text-gray-400 font-bold">No orders match your filters.</div>
        )}
      </div>

      <div className="hidden lg:block bg-white rounded-[32px] shadow-sm border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b">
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
              <tr key={order._id} className="hover:bg-gray-50/30 transition-colors">
                <td className="px-8 py-5 font-mono text-sm font-bold text-gray-600">#{order._id.slice(-6)}</td>
                <td className="px-8 py-5">
                  <span className="text-[10px] font-black uppercase px-4 py-1.5 bg-gray-100 rounded-full">{order.status.replace(/_/g, ' ')}</span>
                </td>
                <td className="px-8 py-5">
                  <div className="flex items-center gap-3">
                    <span className={clsx(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                      order.paymentStatus === 'PAID' ? "bg-green-100 text-green-700" : 
                      order.paymentStatus === 'PARTIAL' ? "bg-orange-100 text-orange-700" : 
                      "bg-red-100 text-red-700"
                    )}>
                      {order.paymentStatus === 'PAID' && <CheckCircle size={12} />}
                      {order.paymentStatus || 'UNPAID'}
                    </span>
                    {order.paymentStatus !== 'PAID' && (
                      <button 
                        onClick={() => setSelectedOrderForPayment(order)}
                        className="p-1.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                      >
                        <DollarSign size={16} />
                      </button>
                    )}
                  </div>
                </td>
                <td className="px-8 py-5 font-black text-center text-primary-dark">{formatCurrency(order.totalAmount)}</td>
                <td className="px-8 py-5 text-right">
                   <div className="flex items-center justify-end gap-3">
                      <CustomSelect value={order.status} options={ORDER_STATUSES} onChange={(val) => onUpdateStatus(order._id, val)} className="w-48" />
                      <button onClick={() => setSelectedOrderDetails(order)} className="p-2.5 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-xl transition-all" title="View Details"><Eye size={18}/></button>
                      <button 
                        onClick={() => onDelete(order._id)} 
                        disabled={currentUserRole !== 'OWNER'}
                        className={clsx(
                          "p-2.5 rounded-xl transition-all",
                          currentUserRole === 'OWNER' ? "text-red-400 hover:text-red-600 hover:bg-red-50" : "text-gray-300 cursor-not-allowed"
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
                <td colSpan={5} className="text-center py-12 text-gray-400 font-bold">No orders match your filters.</td>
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

      {selectedOrderDetails && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl relative animate-in fade-in zoom-in duration-300 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-8 pb-4 flex items-center justify-between border-b border-gray-50 shrink-0">
               <div>
                 <h3 className="text-3xl font-black text-gray-900 tracking-tight">Order Insight</h3>
                 <p className="text-sm font-bold text-gray-400 mt-1">Ref: #{selectedOrderDetails._id}</p>
               </div>
               <button onClick={() => setSelectedOrderDetails(null)} className="text-gray-400 hover:text-gray-900 bg-gray-50 p-2 rounded-full transition-colors"><X size={24}/></button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Customer Info Section */}
              <div className="bg-gray-50 p-6 rounded-[32px] space-y-4">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <User size={14} /> Recipient Intelligence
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
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Truck size={14} /> Shipping Logistics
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
                    <Calendar size={14} /> Placed On
                  </p>
                  <p className="font-black text-gray-900">{new Date(selectedOrderDetails.createdAt).toLocaleString()}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Tag size={14} /> Logic Status
                  </p>
                  <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-black uppercase tracking-wider">
                    {selectedOrderDetails.status.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Package size={14} /> Manifest Items
                </h4>
                
                {/* Mobile View: Cards */}
                <div className="md:hidden space-y-3">
                  {selectedOrderDetails.items.map((item: any, i: number) => (
                    <div key={i} className="bg-white border border-gray-100 p-4 rounded-2xl flex justify-between items-center shadow-sm">
                      <div>
                        <p className="font-bold text-gray-900 text-sm line-clamp-1">{item.name}</p>
                        <p className="text-xs font-bold text-gray-400 mt-1">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-black text-primary-dark text-lg">{formatCurrency(item.price)}</p>
                    </div>
                  ))}
                  <div className="bg-gray-50 p-4 rounded-2xl flex justify-between items-center mt-4 border border-gray-100">
                    <span className="font-black text-gray-900 text-sm">Total Value</span>
                    <span className="font-black text-2xl text-primary-dark">{formatCurrency(selectedOrderDetails.totalAmount)}</span>
                  </div>
                </div>

                {/* Desktop View: Table */}
                <div className="hidden md:block border border-gray-100 rounded-3xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50/50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b">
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
                          <td className="px-6 py-4 text-right font-black text-primary-dark">{formatCurrency(item.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50/30">
                      <tr>
                        <td colSpan={2} className="px-6 py-4 font-black text-gray-900">Total Value</td>
                        <td className="px-6 py-4 text-right font-black text-2xl text-primary-dark">{formatCurrency(selectedOrderDetails.totalAmount)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-primary/5 p-6 rounded-[32px] flex justify-between items-center border border-primary/10">
                <div>
                  <p className="text-xs font-bold text-primary/60 mb-1 uppercase tracking-widest">Financial Status</p>
                  <p className={clsx(
                    "text-xl font-black uppercase tracking-wider",
                    selectedOrderDetails.paymentStatus === 'PAID' ? "text-green-600" : "text-orange-600"
                  )}>
                    {selectedOrderDetails.paymentStatus || 'UNPAID'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-primary/60 mb-1 uppercase tracking-widest">Amount Paid</p>
                  <p className="text-xl font-black text-primary-dark">{formatCurrency(selectedOrderDetails.amountPaid || 0)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
