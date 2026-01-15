'use client';

import { useState } from 'react';
import CustomSelect from '@/components/ui/CustomSelect';
import { Product } from '@/types';
import { Package, Tag, DollarSign, Scale, FileText, Image } from 'lucide-react';

interface ProductFormProps {
  product: Product | null;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ProductForm({ product, onClose, onSuccess }: ProductFormProps) {
  const [data, setData] = useState({
    name: product?.name || '',
    category: product?.category || 'poultry',
    price: product?.price ? product.price.toString() : '',
    unit: product?.unit || 'kg',
    moq: product?.moq ? product.moq.toString() : '1',
    description: product?.description || '',
    image: product?.image || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(product ? `/api/products/${product._id}` : '/api/products', {
      method: product ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, price: parseFloat(data.price), moq: parseInt(data.moq) })
    });
    if (res.ok) onSuccess();
    else alert('Processing error.');
  };

  const labelClass = "text-[10px] font-black text-[#8c6b4f] uppercase tracking-widest mb-2 flex items-center gap-1.5 ml-1";
  
  const categories = [
    { label: 'Poultry', value: 'poultry' },
    { label: 'Goat', value: 'goat' },
    { label: 'Cow', value: 'cow' }
  ];

  const units = [
    { label: 'Kilogram (kg)', value: 'kg' },
    { label: 'Litre (L)', value: 'litre' },
    { label: 'Dozen', value: 'dozen' },
    { label: 'Piece', value: 'piece' },
    { label: 'Head', value: 'head' },
    { label: 'Animal', value: 'animal' }
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className={labelClass}><Package size={12} /> Product Name</label>
        <input 
          type="text" 
          className="w-full bg-[#fdfcf8] border-2 border-gray-100 p-4 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all text-sm font-bold" 
          value={data.name} 
          onChange={e=>setData({...data, name: e.target.value})} 
          placeholder="e.g. Organic Free-Range Eggs"
          required 
        />
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}><Tag size={12} /> Category</label>
          <CustomSelect 
            value={data.category} 
            options={categories} 
            onChange={(val) => setData({...data, category: val})} 
          />
        </div>
        <div>
          <label className={labelClass}><Scale size={12} /> Unit</label>
          <CustomSelect 
            value={data.unit} 
            options={units} 
            onChange={(val) => setData({...data, unit: val})} 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}><DollarSign size={12} /> Price (PKR)</label>
          <input 
            type="number" 
            className="w-full bg-[#fdfcf8] border-2 border-gray-100 p-4 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all text-sm font-bold" 
            value={data.price} 
            onChange={e=>setData({...data, price: e.target.value})} 
            placeholder="0"
            required 
          />
        </div>
        <div>
          <label className={labelClass}>MOQ</label>
          <input 
            type="number" 
            className="w-full bg-[#fdfcf8] border-2 border-gray-100 p-4 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all text-sm font-bold" 
            value={data.moq} 
            onChange={e=>setData({...data, moq: e.target.value})} 
            placeholder="1"
            required 
          />
        </div>
      </div>

      <div>
        <label className={labelClass}><FileText size={12} /> Description</label>
        <textarea 
          className="w-full bg-[#fdfcf8] border-2 border-gray-100 p-4 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all text-sm font-bold resize-none" 
          rows={3} 
          value={data.description} 
          onChange={e=>setData({...data, description: e.target.value})} 
          placeholder="Describe your product..."
        />
      </div>

      <div>
        <label className={labelClass}><Image size={12} /> Image URL</label>
        <input 
          type="text" 
          className="w-full bg-[#fdfcf8] border-2 border-gray-100 p-4 rounded-2xl focus:bg-white focus:border-[#2d4a22]/20 outline-none transition-all text-sm font-bold" 
          value={data.image} 
          onChange={e=>setData({...data, image: e.target.value})} 
          placeholder="https://..."
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button 
          type="button" 
          onClick={onClose} 
          className="flex-1 bg-gray-100 text-gray-500 py-4 rounded-3xl font-black text-sm hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
        <button 
          type="submit" 
          className="flex-[2] bg-[#2d4a22] text-white py-4 rounded-3xl font-black text-sm shadow-xl shadow-[#2d4a22]/30 hover:bg-[#1b3115] transition-all"
        >
          {product ? 'Update Product' : 'Add Product'}
        </button>
      </div>
    </form>
  );
}
