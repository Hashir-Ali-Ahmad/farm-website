'use client';

import { formatCurrency } from '@/lib/format';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { useState } from 'react';
import { ShoppingCart, Package, Info } from 'lucide-react';
import clsx from 'clsx';

type Product = {
  _id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  wholesalePrice?: number;
  unit: string;
  moq: number;
  image?: string;
};

export default function ProductList({ products }: { products: Product[] }) {
  const { data: session } = useSession();
  const { addToCart } = useCart();
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const getPrice = (product: Product) => {
    if (session?.user.role === 'WHOLESALE' && product.wholesalePrice) {
      return product.wholesalePrice;
    }
    return product.price;
  };

  const handleQuantityChange = (id: string, value: number) => {
    setQuantities(prev => ({ ...prev, [id]: value }));
  };

  const handleAddToCart = (product: Product) => {
    const qty = quantities[product._id] || product.moq;
    if (qty < product.moq) {
      alert(`Minimum order quantity for ${product.name} is ${product.moq} ${product.unit}`);
      return;
    }
    
    addToCart({
      productId: product._id,
      name: product.name,
      price: getPrice(product),
      quantity: qty,
      moq: product.moq
    });
    alert('Added to cart!');
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
      {products.map((product) => {
        const isWholesale = session?.user.role === 'WHOLESALE' && product.wholesalePrice;
        const currentPrice = getPrice(product);

        return (
          <div key={product._id} className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden">
            <div className="relative h-56 w-full overflow-hidden bg-gray-100">
               {product.image ? (
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500" 
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center text-gray-400">
                  <Package size={48} className="mb-2 opacity-50" />
                  <span className="text-sm font-medium">No Image</span>
                </div>
              )}
              <div className="absolute top-3 left-3">
                 <span className="inline-block px-3 py-1 text-xs font-bold tracking-wider text-white bg-primary/90 backdrop-blur-sm rounded-full uppercase shadow-sm">
                  {product.category}
                </span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col">
              <div className="mb-2">
                <h3 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                <p className="text-sm text-gray-500 line-clamp-2 mt-1 h-10">
                  {product.description || "Fresh farm produce directly to your table."}
                </p>
              </div>

              <div className="mt-auto pt-4 border-t border-gray-50">
                <div className="flex justify-between items-baseline mb-3">
                  <div className="flex flex-col">
                    <span className="text-2xl font-extrabold text-primary-dark">
                      {formatCurrency(currentPrice)}
                    </span>
                    <span className="text-xs text-gray-400 font-medium">per {product.unit}</span>
                  </div>
                  {isWholesale && (
                    <div className="text-right">
                       <span className="block text-xs text-secondary font-bold bg-secondary/10 px-2 py-1 rounded">
                         Wholesale
                       </span>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
                    <span className="flex items-center gap-1">
                      <Info size={12} /> MOQ
                    </span>
                    <span className="font-semibold text-gray-700">{product.moq} {product.unit}</span>
                  </div>

                  <div className="flex gap-2">
                    {/* Quantity Stepper */}
                    <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                      <button
                        type="button"
                        onClick={() => {
                          const currentQty = quantities[product._id] || product.moq;
                          if (currentQty > product.moq) {
                            handleQuantityChange(product._id, currentQty - 1);
                          }
                        }}
                        className="px-3 py-2 text-gray-600 hover:bg-gray-200 hover:text-primary transition-colors font-bold text-lg disabled:opacity-40 disabled:cursor-not-allowed"
                        disabled={(quantities[product._id] || product.moq) <= product.moq}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={product.moq}
                        value={quantities[product._id] || product.moq}
                        onChange={(e) => handleQuantityChange(product._id, parseInt(e.target.value) || product.moq)}
                        className="w-14 bg-transparent text-center font-bold text-sm border-0 focus:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const currentQty = quantities[product._id] || product.moq;
                          handleQuantityChange(product._id, currentQty + 1);
                        }}
                        className="px-3 py-2 text-gray-600 hover:bg-gray-200 hover:text-primary transition-colors font-bold text-lg"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={!session}
                      className={clsx(
                        "flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-sm font-bold shadow-sm transition-all",
                        session 
                          ? "bg-primary text-white hover:bg-primary-dark hover:shadow-md active:scale-95" 
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      )}
                      style={session ? { backgroundColor: '#2d4a22' } : {}}
                    >
                      <ShoppingCart size={18} />
                      {session ? 'Add' : 'Login'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}