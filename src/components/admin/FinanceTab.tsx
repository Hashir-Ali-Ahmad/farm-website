'use client';

import { useState, useEffect } from 'react';
import { formatCurrency } from '@/lib/format';
import { Skeleton } from '@/components/ui/Skeleton';
import { DollarSign, Clock, TrendingUp, RefreshCw, CheckCircle, Calendar, Wallet, ArrowUpRight } from 'lucide-react';

export default function FinanceTab() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      const res = await fetch(`/api/finance?${params.toString()}`);
      if (res.ok) {
        setStats(await res.json());
      }
    } catch (error) {
      console.error('Failed to fetch finance stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !stats) {
    return (
      <div className="space-y-6">
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-40 rounded-[32px]" />
            <Skeleton className="h-40 rounded-[32px]" />
            <Skeleton className="h-40 rounded-[32px]" />
         </div>
         <Skeleton className="h-64 rounded-[32px]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header with Date Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h2 className="text-2xl font-black text-[#1b3115] tracking-tight">Financial Overview</h2>
           <p className="text-sm font-bold text-[#8c6b4f]">Track your farm's cash flow</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar size={14} className="text-[#8c6b4f] group-hover:text-[#2d4a22] transition-colors" />
              </div>
              <input 
                type="date" 
                className="pl-9 pr-3 py-2.5 bg-[#fdfcf8] rounded-xl text-xs font-bold text-gray-600 uppercase tracking-wider outline-none focus:ring-2 focus:ring-[#2d4a22]/20 transition-all cursor-pointer hover:bg-[#e8e6d9] w-32"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <span className="text-[#8c6b4f] font-black text-xs">TO</span>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar size={14} className="text-[#8c6b4f] group-hover:text-[#2d4a22] transition-colors" />
              </div>
              <input 
                type="date" 
                className="pl-9 pr-3 py-2.5 bg-[#fdfcf8] rounded-xl text-xs font-bold text-gray-600 uppercase tracking-wider outline-none focus:ring-2 focus:ring-[#2d4a22]/20 transition-all cursor-pointer hover:bg-[#e8e6d9] w-32"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <button 
            onClick={fetchStats} 
            className="p-3 bg-[#2d4a22] text-white rounded-2xl shadow-lg shadow-[#2d4a22]/30 hover:shadow-xl hover:bg-[#1b3115] transition-all active:scale-95 flex items-center justify-center"
            title="Apply Filter"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-[#2d4a22] to-[#1b3115] text-white p-8 rounded-[32px] shadow-xl shadow-[#2d4a22]/20 relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-white/60 mb-2">
              <Wallet size={16} />
              <p className="font-bold text-xs uppercase tracking-widest">Total Revenue</p>
            </div>
            <h3 className="text-4xl font-black">{formatCurrency(stats?.totalIncome || 0)}</h3>
            <p className="text-sm text-white/60 mt-2 flex items-center gap-1">
              <ArrowUpRight size={14} />
              From all completed payments
            </p>
          </div>
          <DollarSign size={120} className="absolute -right-6 -bottom-6 text-white/10 group-hover:scale-110 transition-transform duration-500" />
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 relative overflow-hidden group hover:shadow-lg transition-shadow">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-[#8c6b4f] mb-2">
              <Clock size={16} />
              <p className="font-bold text-xs uppercase tracking-widest">Pending Payments</p>
            </div>
            <h3 className="text-4xl font-black text-[#8c6b4f]">{formatCurrency(stats?.pendingIncome || 0)}</h3>
            <p className="text-sm text-gray-400 mt-2">Awaiting customer payment</p>
          </div>
          <Clock size={120} className="absolute -right-6 -bottom-6 text-[#8c6b4f]/5 group-hover:scale-110 transition-transform duration-500" />
        </div>

        <div className="bg-[#fdfcf8] border border-[#e8e6d9] p-8 rounded-[32px] relative overflow-hidden group hover:shadow-lg transition-shadow">
           <div className="relative z-10">
             <div className="flex items-center gap-2 text-[#2d4a22] mb-2">
               <TrendingUp size={16} />
               <p className="font-bold text-xs uppercase tracking-widest">Net Cash Flow</p>
             </div>
             <h3 className="text-4xl font-black text-[#1b3115]">{formatCurrency(stats?.totalIncome || 0)}</h3>
             <p className="text-sm text-gray-400 mt-2">Overall business performance</p>
           </div>
           <TrendingUp size={120} className="absolute -right-6 -bottom-6 text-[#2d4a22]/5 group-hover:scale-110 transition-transform duration-500" />
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
        <h3 className="font-black text-[#1b3115] mb-6 flex items-center gap-2">
          <TrendingUp size={20} className="text-[#2d4a22]" />
          Monthly Revenue Trend
        </h3>
        <div className="flex items-end gap-4 h-48 mt-4">
          {(!stats?.monthlyStats || stats.monthlyStats.length === 0) ? (
             Array.from({ length: 6 }).map((_, i) => {
               const date = new Date();
               date.setMonth(date.getMonth() - (5 - i));
               const monthName = date.toLocaleString('default', { month: 'short' });
               return (
                 <div key={i} className="flex-1 flex flex-col items-center gap-2 group cursor-default opacity-50">
                   <div className="w-full bg-[#fdfcf8] rounded-t-xl relative overflow-hidden h-full flex items-end border border-gray-100">
                      <div className="w-full bg-gray-200 h-[2px] rounded-t-xl"></div>
                   </div>
                   <span className="text-[10px] font-black text-gray-300 uppercase">{monthName}</span>
                 </div>
               )
             })
          ) : (
            stats.monthlyStats.map((stat: any, index: number) => {
               const max = Math.max(...stats.monthlyStats.map((s:any) => s.total)) || 1;
               const height = (stat.total / max) * 100;
               const monthName = new Date(stat._id.year, stat._id.month - 1).toLocaleString('default', { month: 'short' });
               
               return (
                 <div key={index} className="flex-1 flex flex-col items-center gap-2 group cursor-default">
                   <div className="w-full bg-[#fdfcf8] rounded-t-xl relative overflow-hidden h-full flex items-end border border-gray-100">
                      <div 
                        style={{ height: `${height}%` }} 
                        className="w-full bg-gradient-to-t from-[#2d4a22] to-[#4f7742] group-hover:from-[#1b3115] group-hover:to-[#2d4a22] transition-all duration-500 rounded-t-xl relative"
                      >
                         <div className="opacity-0 group-hover:opacity-100 absolute -top-10 left-1/2 -translate-x-1/2 bg-[#1b3115] text-white text-[10px] font-bold px-3 py-1 rounded-lg whitespace-nowrap transition-opacity z-10 shadow-xl">
                           {formatCurrency(stat.total)}
                         </div>
                      </div>
                   </div>
                   <span className="text-[10px] font-black text-[#8c6b4f] uppercase">{monthName}</span>
                 </div>
               )
            })
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-100 bg-gradient-to-r from-[#2d4a22]/5 to-transparent">
          <h3 className="font-black text-[#1b3115] flex items-center gap-2">
            <DollarSign size={20} className="text-[#2d4a22]" />
            Recent Transactions
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#fdfcf8] text-[#8c6b4f] font-black text-[10px] uppercase tracking-widest border-b border-gray-100">
              <tr>
                <th className="px-8 py-5">Date</th>
                <th className="px-8 py-5">Reference</th>
                <th className="px-8 py-5">Amount</th>
                <th className="px-8 py-5">Method</th>
                <th className="px-8 py-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {stats?.recentTransactions?.map((tx: any) => (
                <tr key={tx._id} className="hover:bg-[#fdfcf8] transition-colors">
                  <td className="px-8 py-5 text-sm font-bold text-gray-500">
                    {new Date(tx.date).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900 text-sm">{tx.reference || 'N/A'}</span>
                      <span className="text-xs text-[#8c6b4f] font-mono">
                        {tx.userId?.name 
                          ? `User: ${tx.userId.name}` 
                          : tx.customerName 
                            ? `User: ${tx.customerName} (Del)` 
                            : 'User: Deleted'}
                      </span>
                      <span className="text-[10px] text-gray-300 font-mono mt-0.5">Ord: #{tx.orderId?._id?.slice(-6) || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="font-black text-[#2d4a22]">{formatCurrency(tx.amount)}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-[10px] font-black bg-[#fdfcf8] text-[#8c6b4f] px-3 py-1 rounded-full uppercase tracking-wider border border-gray-100">
                      {tx.paymentMethod}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="flex items-center gap-1 text-[10px] font-black text-[#2d4a22] uppercase tracking-wider">
                      <CheckCircle size={12} /> Completed
                    </span>
                  </td>
                </tr>
              ))}
              {(!stats?.recentTransactions || stats.recentTransactions.length === 0) && (
                 <tr>
                   <td colSpan={5} className="px-8 py-12 text-center">
                     <DollarSign size={48} className="mx-auto text-gray-200 mb-4" />
                     <p className="text-gray-400 font-bold">No transactions recorded yet</p>
                   </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
