'use client';

import { useState } from 'react';
import { X, DollarSign, Wallet } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import CustomSelect from '@/components/ui/CustomSelect';

interface PaymentModalProps {
  order: any;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PaymentModal({ order, onClose, onSuccess }: PaymentModalProps) {
  const [amount, setAmount] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [reference, setReference] = useState('');
  const [isFullPayment, setIsFullPayment] = useState(true);
  const [loading, setLoading] = useState(false);

  const pendingAmount = order.totalAmount - (order.amountPaid || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const amountToPay = isFullPayment ? pendingAmount : parseFloat(amount);

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order._id,
          userId: order.user?._id || (typeof order.user === 'string' ? order.user : null),
          amount: amountToPay,
          paymentMethod,
          reference
        })
      });

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        const errorData = await res.json();
        alert(`Failed to record payment: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const paymentMethods = [
    { label: 'Cash', value: 'CASH' },
    { label: 'Bank Transfer', value: 'BANK_TRANSFER' },
    { label: 'Card Payment', value: 'CARD' },
    { label: 'Other', value: 'OTHER' }
  ];

  return (
    <div className="fixed inset-0 bg-[#1b3115]/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white rounded-t-[32px] sm:rounded-[40px] w-full max-w-lg shadow-2xl relative animate-in fade-in slide-in-from-bottom sm:zoom-in duration-300 max-h-[90vh] sm:max-h-[85vh] overflow-hidden flex flex-col">
        <div className="p-6 sm:p-8 pb-4 flex items-center justify-between border-b border-gray-100 bg-gradient-to-r from-[#2d4a22]/5 to-transparent shrink-0">
           <div>
             <h3 className="text-xl sm:text-2xl font-black text-[#1b3115] tracking-tight">Record Payment</h3>
             <p className="text-xs font-bold text-[#8c6b4f] mt-1">Order #{order._id.slice(-6)}</p>
           </div>
           <button onClick={onClose} className="text-gray-400 hover:text-[#1b3115] bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"><X size={24}/></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          <div className="bg-gradient-to-r from-[#2d4a22]/10 to-[#8c6b4f]/10 p-6 rounded-3xl flex justify-between items-center border border-[#2d4a22]/10">
            <div>
              <p className="text-xs font-black text-[#8c6b4f] uppercase tracking-widest mb-1">Pending Amount</p>
              <p className="text-3xl font-black text-[#1b3115]">{formatCurrency(pendingAmount)}</p>
            </div>
            <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center text-[#2d4a22] shadow-sm border border-gray-100">
              <Wallet size={28} />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest ml-1">Payment Type</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsFullPayment(true)}
                className={`flex-1 py-4 rounded-2xl font-bold text-sm transition-all border-2 ${
                  isFullPayment 
                    ? 'border-[#2d4a22] bg-[#2d4a22]/5 text-[#2d4a22]' 
                    : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                }`}
              >
                Full Payment
              </button>
              <button
                type="button"
                onClick={() => setIsFullPayment(false)}
                className={`flex-1 py-4 rounded-2xl font-bold text-sm transition-all border-2 ${
                  !isFullPayment 
                    ? 'border-[#2d4a22] bg-[#2d4a22]/5 text-[#2d4a22]' 
                    : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                }`}
              >
                Partial Amount
              </button>
            </div>
          </div>

          {!isFullPayment && (
            <div className="animate-in fade-in slide-in-from-top-2">
              <label className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest ml-1 mb-2 block">Amount Received</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8c6b4f] font-bold">Rs</span>
                <input 
                  type="number" 
                  className="w-full bg-[#fdfcf8] border-2 border-gray-100 p-4 pl-12 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all text-lg font-bold"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  max={pendingAmount}
                  placeholder="0.00"
                  required={!isFullPayment}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest ml-1 mb-2 block">Method</label>
              <CustomSelect 
                value={paymentMethod} 
                options={paymentMethods} 
                onChange={setPaymentMethod} 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest ml-1 mb-2 block">Reference (Opt)</label>
              <input 
                type="text" 
                className="w-full bg-[#fdfcf8] border border-gray-100 p-3.5 rounded-xl focus:border-[#2d4a22]/30 outline-none transition-all font-bold text-sm"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="#TXN-1234"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading || (!isFullPayment && !amount)}
            className="w-full bg-[#2d4a22] text-white py-4 rounded-3xl font-black text-sm shadow-xl shadow-[#2d4a22]/30 hover:shadow-2xl hover:bg-[#1b3115] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <DollarSign size={18} />
            {loading ? 'Processing...' : 'Confirm Payment'}
          </button>
        </form>
      </div>
    </div>
  );
}
