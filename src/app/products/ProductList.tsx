'use client';

import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <div key={product._id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100 flex flex-col">
      {product.image ? (
            <img src={product.image} alt={product.name} className="h-48 w-full object-cover" />
          ) : (
            <div className="h-48 bg-gray-200 w-full flex items-center justify-center text-gray-500">
              No Image
            </div>
          )}
          <div className="p-6 flex-1 flex flex-col">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
                <span className="inline-block px-2 py-1 text-xs font-semibold tracking-wide text-green-800 bg-green-100 rounded-full mt-1 uppercase">
                  {product.category}
                </span>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-gray-900">${getPrice(product)}</p>
                <p className="text-sm text-gray-500">per {product.unit}</p>
              </div>
            </div>
            
            <p className="mt-2 text-gray-600 text-sm flex-1">{product.description}</p>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">MOQ: {product.moq} {product.unit}</span>
                {session?.user.role === 'WHOLESALE' && product.wholesalePrice && (
                  <span className="text-sm text-blue-600 font-medium">Wholesale Pricing Active</span>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min={product.moq}
                  value={quantities[product._id] || product.moq}
                  onChange={(e) => handleQuantityChange(product._id, parseInt(e.target.value))}
                  className="block w-20 rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm border p-2"
                />
                <button
                  onClick={() => handleAddToCart(product)}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!session}
                >
                  <ShoppingCart size={18} />
                  <span>{session ? 'Add to Cart' : 'Login to Order'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
