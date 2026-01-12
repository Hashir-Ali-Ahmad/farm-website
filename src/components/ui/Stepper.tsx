'use client';

import { Minus, Plus } from 'lucide-react';

export default function Stepper({ value, unit, onChange }: { value: number, unit: string, onChange: (val: number) => void }) {
  return (
    <div className="inline-flex items-center bg-gray-100 rounded-2xl p-1 shadow-inner border border-gray-200 shrink-0">
      <button 
        type="button"
        onClick={() => onChange(value - 1)}
        className="p-1.5 text-gray-500 hover:text-primary hover:bg-white rounded-lg transition-all active:scale-90"
      >
        <Minus size={14} />
      </button>
      <div className="flex flex-col items-center px-1 min-w-[50px]">
        <input 
          type="number" 
          className="w-full bg-transparent text-center font-black text-xs outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value) || 0)}
        />
        <span className="text-[7px] font-black uppercase text-gray-400 -mt-0.5">{unit}</span>
      </div>
      <button 
        type="button"
        onClick={() => onChange(value + 1)}
        className="p-1.5 text-gray-500 hover:text-primary hover:bg-white rounded-lg transition-all active:scale-90"
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
