'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import clsx from 'clsx';

export default function CustomSelect({ value, options, onChange, className }: { value: string, options: string[] | {label: string, value: string}[], onChange: (val: string) => void, className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownStyle({
        position: 'fixed',
        top: rect.bottom + 8,
        left: rect.left,
        width: rect.width,
        zIndex: 9999,
        opacity: 1,
      });
    }
  }, [isOpen]);

  const normalizedOptions = options.map(opt => typeof opt === 'string' ? { label: opt.replace(/_/g, ' '), value: opt } : opt);
  const currentOption = normalizedOptions.find(o => o.value === value) || normalizedOptions[0];

  return (
    <div className={clsx("relative", className)} ref={containerRef}>
      <button 
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-tight shadow-sm hover:border-primary transition-all text-left"
      >
        <span className="truncate">{currentOption?.label}</span>
        <ChevronDown size={14} className={clsx("transition-transform duration-200 ml-2 shrink-0", isOpen && "rotate-180")} />
      </button>
      
      {isOpen && (
        <div 
          style={{
             position: 'fixed',
             opacity: 0,
             ...dropdownStyle
          }}
          className="bg-white border border-gray-100 rounded-2xl shadow-2xl overflow-hidden py-2 animate-in fade-in slide-in-from-top-2 duration-200 max-h-60 overflow-y-auto"
        >
          {normalizedOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setIsOpen(false); }}
              className={clsx(
                "w-full text-left px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-colors",
                value === opt.value ? "bg-primary text-white" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
