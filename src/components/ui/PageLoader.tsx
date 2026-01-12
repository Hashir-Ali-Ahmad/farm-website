'use client';

import { useEffect, useState } from 'react';
import { Leaf } from 'lucide-react';
import clsx from 'clsx';

export default function PageLoader() {
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Simulate minimum loading time for visual effect
    const timer = setTimeout(() => {
      setIsLoading(false);
      // Delay hiding to allow fade animation
      setTimeout(() => setIsVisible(false), 500);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div 
      className={clsx(
        "fixed inset-0 z-[9999] flex items-center justify-center bg-primary-dark transition-opacity duration-500",
        isLoading ? "opacity-100" : "opacity-0"
      )}
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-dark via-primary to-primary-dark" />
      
      {/* Animated background circles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-primary-light/20 animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary-light/10 animate-pulse" style={{ animationDelay: '300ms' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-primary-light/5 animate-pulse" style={{ animationDelay: '600ms' }} />
      </div>
      
      {/* Loader content */}
      <div className="relative z-10 flex flex-col items-center gap-8">
        {/* Animated logo */}
        <div className="relative">
          <div className="p-6 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 animate-scale-in-bounce">
            <Leaf size={48} className="text-white" />
          </div>
          {/* Rotating ring */}
          <div className="absolute inset-0 -m-4">
            <svg className="w-full h-full animate-spin-slow" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="2"
                strokeDasharray="70 200"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
        
        {/* Brand text */}
        <div className="text-center animate-fade-in-up" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Farm<span className="text-secondary-light">Whole</span>
          </h1>
          <p className="text-white/50 text-sm mt-2 font-medium">Loading fresh content...</p>
        </div>
        
        {/* Progress bar */}
        <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden animate-fade-in" style={{ animationDelay: '500ms', animationFillMode: 'both' }}>
          <div className="h-full bg-gradient-to-r from-secondary to-secondary-light rounded-full animate-shimmer" style={{ width: '60%' }} />
        </div>
      </div>
    </div>
  );
}
