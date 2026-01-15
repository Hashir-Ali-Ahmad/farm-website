'use client';

import { BarChart3, Package, AlertTriangle } from 'lucide-react';
import Stepper from '@/components/ui/Stepper';
import { Product } from '@/types';

interface InventoryTabProps {
  products: Product[];
  inventory: Record<string, number>;
  onUpdateStock: (productId: string, quantity: number) => void;
}

export default function InventoryTab({ products, inventory, onUpdateStock }: InventoryTabProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[32px] border border-gray-100">
        <div className="p-6 bg-[#8c6b4f]/10 rounded-full mb-6">
          <Package size={48} className="text-[#8c6b4f]" />
        </div>
        <h3 className="text-xl font-black text-gray-900 mb-2">No Inventory to Manage</h3>
        <p className="text-gray-500">Add products first to manage their stock levels.</p>
      </div>
    );
  }

  const lowStockProducts = products.filter(p => (inventory[p._id] || 0) < 5);
  const outOfStockProducts = products.filter(p => (inventory[p._id] || 0) === 0);

  return (
    <div className="space-y-6">
      {/* Stock Alerts */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <div className="bg-gradient-to-r from-[#8c6b4f]/10 to-orange-50 p-5 rounded-3xl border border-[#8c6b4f]/20 flex items-start gap-4">
          <div className="p-3 bg-[#8c6b4f]/20 rounded-2xl shrink-0">
            <AlertTriangle size={24} className="text-[#8c6b4f]" />
          </div>
          <div>
            <h4 className="font-black text-[#8c6b4f] mb-1">Stock Alert</h4>
            <p className="text-sm text-gray-600">
              {outOfStockProducts.length > 0 && (
                <span className="font-bold text-red-600">{outOfStockProducts.length} out of stock</span>
              )}
              {outOfStockProducts.length > 0 && lowStockProducts.length > 0 && ' • '}
              {lowStockProducts.length > 0 && (
                <span className="font-bold text-[#8c6b4f]">{lowStockProducts.length} running low</span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Inventory Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((p) => {
          const stock = inventory[p._id] || 0;
          const isLowStock = stock < 5 && stock > 0;
          const isOutOfStock = stock === 0;
          
          return (
            <div 
              key={p._id} 
              className={`bg-white p-6 rounded-[32px] shadow-sm border transition-all duration-300 hover:shadow-lg ${
                isOutOfStock ? 'border-red-200 bg-red-50/30' :
                isLowStock ? 'border-[#8c6b4f]/30 bg-[#8c6b4f]/5' :
                'border-gray-100 hover:border-[#2d4a22]/20'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl ${
                  isOutOfStock ? 'bg-red-100 text-red-600' :
                  isLowStock ? 'bg-[#8c6b4f]/10 text-[#8c6b4f]' :
                  'bg-[#2d4a22]/10 text-[#2d4a22]'
                }`}>
                  <BarChart3 size={24} />
                </div>
                {isOutOfStock && (
                  <span className="text-[10px] font-black text-red-600 bg-red-100 px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">
                    Out of Stock
                  </span>
                )}
                {isLowStock && (
                  <span className="text-[10px] font-black text-[#8c6b4f] bg-[#8c6b4f]/10 px-3 py-1 rounded-full uppercase tracking-wider">
                    Low Stock
                  </span>
                )}
              </div>
              
              <h3 className="text-lg font-black text-gray-900 mb-1 truncate">{p.name}</h3>
              <p className="text-xs text-[#8c6b4f] font-bold uppercase tracking-widest mb-6">{p.category}</p>
              
              <div className="bg-[#fdfcf8] rounded-3xl p-4 border border-gray-100">
                <div className="flex flex-col items-center justify-between border-b border-gray-100 pb-3 mb-3">
                  <span className="text-[10px] font-black text-gray-400 uppercase mb-1">Current Stock</span>
                  <div className="flex items-baseline gap-1">
                    <span className={`text-2xl font-black ${
                      isOutOfStock ? 'text-red-600' :
                      isLowStock ? 'text-[#8c6b4f]' :
                      'text-[#2d4a22]'
                    }`}>
                      {stock}
                    </span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase">{p.unit}</span>
                  </div>
                </div>
                <div className="flex justify-center">
                  <Stepper value={stock} unit={p.unit} onChange={(val) => onUpdateStock(p._id, val)} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
