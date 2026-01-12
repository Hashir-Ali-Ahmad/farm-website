'use client';

import { BarChart3 } from 'lucide-react';
import Stepper from '@/components/ui/Stepper';
import { Product } from '@/types';

interface InventoryTabProps {
  products: Product[];
  inventory: Record<string, number>;
  onUpdateStock: (productId: string, quantity: number) => void;
}

export default function InventoryTab({ products, inventory, onUpdateStock }: InventoryTabProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((p) => (
        <div key={p._id} className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100 hover:shadow-xl transition-all">
          <div className="flex justify-between items-start mb-4">
             <div className="p-3 bg-primary/5 text-primary rounded-2xl"><BarChart3 size={24} /></div>
             {(inventory[p._id] || 0) < 5 && <span className="text-[10px] font-black text-red-600 bg-red-50 px-2 py-1 rounded-full uppercase tracking-wider">Low Stock</span>}
          </div>
          <h3 className="text-lg font-black text-gray-900 mb-1 truncate">{p.name}</h3>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-6">{p.category}</p>
          <div className="flex flex-col gap-4 bg-gray-50 rounded-3xl p-4">
             <div className="flex flex-col items-center justify-between border-b border-gray-100 pb-2">
                <span className="text-[10px] font-black text-gray-400 uppercase">Current Stock</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-black truncate max-w-[100px]">{inventory[p._id] || 0}</span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">{p.unit}</span>
                </div>
             </div>
             <div className="flex justify-center">
                <Stepper value={inventory[p._id] || 0} unit={p.unit} onChange={(val) => onUpdateStock(p._id, val)} />
             </div>
          </div>
        </div>
      ))}
    </div>
  );
}
