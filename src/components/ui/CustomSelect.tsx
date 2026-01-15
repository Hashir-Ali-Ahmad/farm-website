'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import clsx from 'clsx';
import { createPortal } from 'react-dom';

export default function CustomSelect({ value, options, onChange, className }: { value: string, options: string[] | {label: string, value: string}[], onChange: (val: string) => void, className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current && 
        !containerRef.current.contains(event.target as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const dropdownHeight = 240;
      
      const spaceBelow = viewportHeight - rect.bottom - 16;
      const spaceAbove = rect.top - 16;
      const showAbove = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;
      
      setDropdownStyle({
        position: 'fixed',
        ...(showAbove ? { bottom: viewportHeight - rect.top + 8 } : { top: rect.bottom + 8 }),
        left: rect.left,
        width: rect.width,
        zIndex: 99999,
        maxHeight: Math.min(dropdownHeight, showAbove ? spaceAbove : spaceBelow),
      });
    }
  }, [isOpen]);

  // Close on outside scroll only (not when scrolling inside dropdown)
  useEffect(() => {
    if (isOpen) {
      const handleScroll = (e: Event) => {
        // Don't close if scrolling inside the dropdown
        if (dropdownRef.current?.contains(e.target as Node)) {
          return;
        }
        setIsOpen(false);
      };
      window.addEventListener('scroll', handleScroll, true);
      return () => window.removeEventListener('scroll', handleScroll, true);
    }
  }, [isOpen]);

  const normalizedOptions = options.map(opt => typeof opt === 'string' ? { label: opt.replace(/_/g, ' '), value: opt } : opt);
  const currentOption = normalizedOptions.find(o => o.value === value) || normalizedOptions[0];

  const dropdown = isOpen && mounted ? createPortal(
    <div 
      ref={dropdownRef}
      style={dropdownStyle}
      className="bg-white border border-gray-100 rounded-2xl shadow-2xl overflow-hidden py-2 animate-in fade-in slide-in-from-top-2 duration-200 overflow-y-auto"
    >
      {normalizedOptions.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => { onChange(opt.value); setIsOpen(false); }}
          className={clsx(
            "w-full text-left px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-colors flex items-center justify-between gap-2",
            value === opt.value 
              ? "bg-[#2d4a22] text-white" 
              : "text-gray-500 hover:bg-[#fdfcf8] hover:text-[#1b3115]"
          )}
        >
          <span>{opt.label}</span>
          {value === opt.value && <Check size={12} />}
        </button>
      ))}
    </div>,
    document.body
  ) : null;

  return (
    <div className={clsx("relative", className)} ref={containerRef}>
      <button 
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={clsx(
          "flex items-center justify-between w-full bg-white border rounded-xl px-4 py-3 text-xs font-black uppercase tracking-tight shadow-sm transition-all text-left",
          isOpen 
            ? "border-[#2d4a22] ring-2 ring-[#2d4a22]/10" 
            : "border-gray-200 hover:border-[#2d4a22]/50"
        )}
      >
        <span className="truncate text-[#1b3115]">{currentOption?.label}</span>
        <ChevronDown size={14} className={clsx("transition-transform duration-200 ml-2 shrink-0 text-[#8c6b4f]", isOpen && "rotate-180")} />
      </button>
      
      {dropdown}
    </div>
  );
}
