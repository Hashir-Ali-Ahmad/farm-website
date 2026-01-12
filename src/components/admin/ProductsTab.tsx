'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, Package, X } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { Product } from '@/types';
import ProductForm from './ProductForm';

interface ProductsTabProps {
  products: Product[];
  onRefresh: () => void;
  onDelete: (productId: string) => void;
}

export default function ProductsTab({ products, onRefresh, onDelete }: ProductsTabProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <p className="text-sm font-bold text-gray-400">{products.length} Products Cataloged</p>
         <button onClick={() => { setEditing(null); setIsFormOpen(true); }} className="bg-primary text-white px-6 py-3 rounded-2xl font-black text-sm hover:shadow-xl hover:shadow-primary/20 transition-all flex items-center gap-2"><Plus size={20}/> New Product</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {products.map((p) => (
          <div key={p._id} className="bg-white rounded-[32px] border border-gray-100 overflow-hidden group hover:shadow-xl transition-all duration-300">
             <div className="h-48 bg-gray-50 relative overflow-hidden">
                {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /> : <div className="w-full h-full flex items-center justify-center text-gray-200"><Package size={64} /></div>}
                <div className="absolute top-4 right-4 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all">
                   <button onClick={() => { setEditing(p); setIsFormOpen(true); }} className="p-3 bg-white/90 backdrop-blur shadow-xl rounded-2xl text-blue-600 hover:text-white hover:bg-blue-600 transition-all"><Edit2 size={18}/></button>
                   <button onClick={() => onDelete(p._id)} className="p-3 bg-white/90 backdrop-blur shadow-xl rounded-2xl text-red-600 hover:text-white hover:bg-red-600 transition-all"><Trash2 size={18}/></button>
                </div>
             </div>
             <div className="p-6">
                <h3 className="font-black text-lg text-gray-900 mb-1 truncate">{p.name}</h3>
                <p className="text-2xl font-black text-primary-dark mb-4">{formatCurrency(p.price)} <span className="text-xs font-bold text-gray-400">/ {p.unit}</span></p>
                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400"><span className="bg-gray-50 px-2 py-1 rounded-md">{p.category}</span><span className="bg-gray-50 px-2 py-1 rounded-md">MOQ: {p.moq}</span></div>
             </div>
          </div>
        ))}
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-2xl p-8 md:p-12 shadow-2xl relative animate-in fade-in zoom-in duration-300 max-h-[95vh] overflow-y-auto">
            <button onClick={() => setIsFormOpen(false)} className="absolute top-8 right-8 text-gray-400 hover:text-gray-900 bg-gray-50 p-2 rounded-full"><X size={24}/></button>
            <h3 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">{editing ? 'Refine Product' : 'Fresh Addition'}</h3>
            <ProductForm product={editing} onClose={() => setIsFormOpen(false)} onSuccess={() => { setIsFormOpen(false); onRefresh(); }} />
          </div>
        </div>
      )}
    </div>
  );
}
