'use client';

import { useState } from 'react';
import CustomSelect from '@/components/ui/CustomSelect';
import { Product } from '@/types';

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

  const labelClass = "text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block ml-1";
  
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
        <label className={labelClass}>Product Identity</label>
        <input 
          type="text" 
          className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
          value={data.name} 
          onChange={e=>setData({...data, name: e.target.value})} 
          required 
        />
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}>Category</label>
          <CustomSelect 
            value={data.category} 
            options={categories} 
            onChange={(val) => setData({...data, category: val})} 
          />
        </div>
        <div>
          <label className={labelClass}>Unit</label>
          <CustomSelect 
            value={data.unit} 
            options={units} 
            onChange={(val) => setData({...data, unit: val})} 
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className={labelClass}>Price (PKR)</label>
          <input 
            type="number" 
            className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
            value={data.price} 
            onChange={e=>setData({...data, price: e.target.value})} 
            required 
          />
        </div>
        <div>
          <label className={labelClass}>MOQ</label>
          <input 
            type="number" 
            className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
            value={data.moq} 
            onChange={e=>setData({...data, moq: e.target.value})} 
            required 
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea 
          className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
          rows={2} 
          value={data.description} 
          onChange={e=>setData({...data, description: e.target.value})} 
        />
      </div>

      <div>
        <label className={labelClass}>Image URL</label>
        <input 
          type="text" 
          className="w-full bg-gray-50 border-2 border-gray-50 p-4 rounded-2xl focus:bg-white focus:border-primary/20 outline-none transition-all text-sm font-bold" 
          value={data.image} 
          onChange={e=>setData({...data, image: e.target.value})} 
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button type="button" onClick={onClose} className="flex-1 bg-gray-50 text-gray-500 py-4 rounded-3xl font-black text-sm">Cancel</button>
        <button type="submit" className="flex-[2] bg-primary text-white py-4 rounded-3xl font-black text-sm shadow-xl shadow-primary/30">Confirm {product ? 'Update' : 'Addition'}</button>
      </div>
    </form>
  );
}
