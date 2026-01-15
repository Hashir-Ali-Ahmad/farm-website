'use client';

import { useState } from 'react';
import { Plus, Edit2, Trash2, Package, X, Leaf } from 'lucide-react';
import { formatCurrency } from '@/lib/format';
import { Product } from '@/types';
import ProductForm from './ProductForm';
import { Skeleton } from '@/components/ui/Skeleton';

interface ProductsTabProps {
  products: Product[];
  isLoading?: boolean;
  onRefresh: () => void;
  onDelete: (productId: string) => void;
}

export default function ProductsTab({ products, isLoading = false, onRefresh, onDelete }: ProductsTabProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
         <div>
           <p className="text-sm font-bold text-gray-400">
             {isLoading ? <Skeleton className="h-5 w-32" /> : `${products.length} Products in Catalog`}
           </p>
         </div>
         <button 
           onClick={() => { setEditing(null); setIsFormOpen(true); }} 
           className="bg-[#2d4a22] text-white px-6 py-3 rounded-2xl font-black text-sm hover:bg-[#1b3115] hover:shadow-xl hover:shadow-[#2d4a22]/20 transition-all flex items-center gap-2"
         >
           <Plus size={20}/> Add Product
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-[32px] border border-gray-100 overflow-hidden h-[340px]">
              <Skeleton className="h-48 w-full" />
              <div className="p-6 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-8 w-1/2" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16 rounded-md" />
                  <Skeleton className="h-6 w-16 rounded-md" />
                </div>
              </div>
            </div>
          ))
        ) : products.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-[32px] border border-gray-100">
            <div className="p-6 bg-[#2d4a22]/10 rounded-full mb-6">
              <Leaf size={48} className="text-[#2d4a22]" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">No Products Yet</h3>
            <p className="text-gray-500 mb-6">Start building your catalog by adding your first product.</p>
            <button 
              onClick={() => { setEditing(null); setIsFormOpen(true); }} 
              className="bg-[#2d4a22] text-white px-6 py-3 rounded-2xl font-black text-sm hover:bg-[#1b3115] transition-all flex items-center gap-2"
            >
              <Plus size={20}/> Add First Product
            </button>
          </div>
        ) : (
          products.map((p) => (
            <div key={p._id} className="bg-white rounded-[32px] border border-gray-100 overflow-hidden group hover:shadow-xl hover:border-[#2d4a22]/20 transition-all duration-300">
               <div className="h-48 bg-gradient-to-br from-[#fdfcf8] to-[#e8e6d9] relative overflow-hidden">
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package size={64} className="text-[#2d4a22]/20" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                     <button 
                       onClick={() => { setEditing(p); setIsFormOpen(true); }} 
                       className="p-3 bg-white/95 backdrop-blur shadow-xl rounded-2xl text-[#2d4a22] hover:text-white hover:bg-[#2d4a22] transition-all"
                     >
                       <Edit2 size={18}/>
                     </button>
                     <button 
                       onClick={() => onDelete(p._id)} 
                       className="p-3 bg-white/95 backdrop-blur shadow-xl rounded-2xl text-red-500 hover:text-white hover:bg-red-500 transition-all"
                     >
                       <Trash2 size={18}/>
                     </button>
                  </div>
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4">
                    <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black text-[#2d4a22] uppercase tracking-wider">
                      {p.category}
                    </span>
                  </div>
               </div>
               <div className="p-6">
                  <h3 className="font-black text-lg text-gray-900 mb-2 truncate">{p.name}</h3>
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-2xl font-black text-[#1b3115]">{formatCurrency(p.price)}</span>
                    <span className="text-xs font-bold text-[#8c6b4f]">/ {p.unit}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-[#fdfcf8] border border-gray-100 px-3 py-1.5 rounded-xl text-[10px] font-black text-gray-500 uppercase tracking-wider">
                      MOQ: {p.moq}
                    </span>
                  </div>
               </div>
            </div>
          ))
        )}
      </div>

      {/* Product Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-[#1b3115]/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl relative animate-in fade-in zoom-in duration-300 max-h-[95vh] flex flex-col overflow-hidden">
            <div className="p-8 md:p-12 pb-4 flex-none relative z-10 bg-gradient-to-r from-[#2d4a22]/5 to-transparent border-b border-gray-100">
              <button onClick={() => setIsFormOpen(false)} className="absolute top-8 right-8 text-gray-400 hover:text-[#1b3115] bg-gray-100 hover:bg-gray-200 p-2 rounded-full transition-colors"><X size={24}/></button>
              <h3 className="text-3xl font-black text-[#1b3115] tracking-tight">{editing ? 'Edit Product' : 'Add New Product'}</h3>
              <p className="text-sm font-bold text-[#8c6b4f] mt-1">{editing ? 'Update product details' : 'Fill in the product information'}</p>
            </div>
            <div className="flex-1 overflow-y-auto p-8 md:p-12 pt-6">
              <ProductForm product={editing} onClose={() => setIsFormOpen(false)} onSuccess={() => { setIsFormOpen(false); onRefresh(); }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
