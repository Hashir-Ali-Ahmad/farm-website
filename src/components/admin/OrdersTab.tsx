'use client';

import { Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import CustomSelect from '@/components/ui/CustomSelect';
import { ORDER_STATUSES } from '@/types';
import { Skeleton } from '@/components/ui/Skeleton';

interface OrdersTabProps {
  orders: any[];
  isLoading?: boolean;
  onUpdateStatus: (orderId: string, status: string) => void;
  onDelete: (orderId: string) => void;
}

export default function OrdersTab({ orders, isLoading = false, onUpdateStatus, onDelete }: OrdersTabProps) {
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
              <tr><th className="px-8 py-5">Order ID</th><th className="px-8 py-5">Status</th><th className="px-8 py-5 text-center">Total</th><th className="px-8 py-5 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  <td className="px-8 py-5"><Skeleton className="h-4 w-20" /></td>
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
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:hidden">
        {orders.map((order: any) => (
          <div key={order._id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4">
            <div className="flex justify-between items-start">
              <p className="font-mono text-xs font-bold text-gray-400">#{order._id.slice(-6)}</p>
              <button onClick={() => onDelete(order._id)} className="text-red-400 p-2 hover:bg-red-50 rounded-lg"><Trash2 size={18} /></button>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black uppercase tracking-tighter bg-gray-50 px-3 py-1 rounded-full">{order.status.replace(/_/g, ' ')}</span>
              <p className="text-lg font-black text-primary-dark">{formatCurrency(order.totalAmount)}</p>
            </div>
            <div className="pt-4 border-t border-gray-50">
               <CustomSelect value={order.status} options={ORDER_STATUSES} onChange={(val) => onUpdateStatus(order._id, val)} />
            </div>
          </div>
        ))}
      </div>

      <div className="hidden lg:block bg-white rounded-[32px] shadow-sm border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 text-gray-400 font-black text-[10px] uppercase tracking-widest border-b">
            <tr><th className="px-8 py-5">Order ID</th><th className="px-8 py-5">Status</th><th className="px-8 py-5 text-center">Total</th><th className="px-8 py-5 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.map((order: any) => (
              <tr key={order._id} className="hover:bg-gray-50/30 transition-colors">
                <td className="px-8 py-5 font-mono text-sm font-bold text-gray-600">#{order._id.slice(-6)}</td>
                <td className="px-8 py-5">
                  <span className="text-[10px] font-black uppercase px-4 py-1.5 bg-gray-100 rounded-full">{order.status.replace(/_/g, ' ')}</span>
                </td>
                <td className="px-8 py-5 font-black text-center text-primary-dark">{formatCurrency(order.totalAmount)}</td>
                <td className="px-8 py-5 text-right">
                   <div className="flex items-center justify-end gap-3">
                      <CustomSelect value={order.status} options={ORDER_STATUSES} onChange={(val) => onUpdateStatus(order._id, val)} className="w-48" />
                      <button onClick={() => onDelete(order._id)} className="p-2.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl"><Trash2 size={18}/></button>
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
