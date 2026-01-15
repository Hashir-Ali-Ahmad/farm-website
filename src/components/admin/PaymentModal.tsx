'use client';

import { useState } from 'react';
import { X, DollarSign, CreditCard, Banknote } from 'lucide-react';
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

  // Calculate pending amount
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
          userId: order.user?._id || (typeof order.user === 'string' ? order.user : null), // Handle populated, unpopulated, or deleted user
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
    <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-[40px] w-full max-w-lg shadow-2xl relative animate-in fade-in zoom-in duration-300 overflow-hidden">
        <div className="p-8 pb-4 flex items-center justify-between border-b border-gray-50">
           <div>
             <h3 className="text-2xl font-black text-gray-900 tracking-tight">Record Payment</h3>
             <p className="text-xs font-bold text-gray-400 mt-1">Order #{order._id.slice(-6)}</p>
           </div>
           <button onClick={onClose} className="text-gray-400 hover:text-gray-900 bg-gray-50 p-2 rounded-full transition-colors"><X size={24}/></button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="bg-gray-50 p-6 rounded-3xl flex justify-between items-center">
            <div>
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Pending Amount</p>
              <p className="text-3xl font-black text-primary-dark">{formatCurrency(pendingAmount)}</p>
            </div>
            <div className="h-12 w-12 bg-white rounded-full flex items-center justify-center text-green-600 shadow-sm">
              <DollarSign size={24} />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Payment Type</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsFullPayment(true)}
                className={`flex-1 py-4 rounded-2xl font-bold text-sm transition-all border-2 ${isFullPayment ? 'border-primary bg-primary/5 text-primary' : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'}`}
              >
                Full Payment
              </button>
              <button
                type="button"
                onClick={() => setIsFullPayment(false)}
                className={`flex-1 py-4 rounded-2xl font-bold text-sm transition-all border-2 ${!isFullPayment ? 'border-primary bg-primary/5 text-primary' : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'}`}
              >
                Partial Amount
              </button>
            </div>
          </div>

          {!isFullPayment && (
            <div className="animate-in fade-in slide-in-from-top-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Amount Received</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">Rs</span>
                <input 
                  type="number" 
                  className="w-full bg-white border-2 border-gray-100 p-4 pl-12 rounded-2xl focus:border-primary/20 outline-none transition-all text-lg font-bold"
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
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Method</label>
              <CustomSelect 
                value={paymentMethod} 
                options={paymentMethods} 
                onChange={setPaymentMethod} 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1 mb-2 block">Reference (Opt)</label>
              <input 
                type="text" 
                className="w-full bg-white border border-gray-200 p-3.5 rounded-xl focus:border-primary/30 outline-none transition-all font-bold text-sm"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="#TXN-1234"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading || (!isFullPayment && !amount)}
            className="w-full bg-primary text-white py-4 rounded-3xl font-black text-sm shadow-xl shadow-primary/30 hover:shadow-2xl hover:bg-primary-dark transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? 'Processing...' : 'Confirm Payment'}
          </button>
        </form>
      </div>
    </div>
  );
}
