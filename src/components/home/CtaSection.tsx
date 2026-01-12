'use client';

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import clsx from "clsx";

export default function CtaSection() {
  const { ref: ctaRef, isVisible: ctaVisible } = useScrollAnimation<HTMLElement>();

  return (
    <section 
      ref={ctaRef}
      className="relative py-24 lg:py-32 overflow-hidden"
    >
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary animate-gradient" />
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
      
      <div 
        className={clsx(
          "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 transition-all duration-1000",
          ctaVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}
      >
        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white mb-6">
          Ready to Experience
          <br />
          <span className="text-white/80">Farm Fresh Quality?</span>
        </h2>
        <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto">
          Join hundreds of happy businesses and families who trust us for their premium farm produce.
        </p>
        <Link 
          href="/products"
          className="group inline-flex items-center justify-center gap-3 bg-white text-secondary font-bold text-lg py-5 px-10 rounded-full transition-all duration-300 hover:shadow-2xl hover:shadow-black/20 hover:-translate-y-1"
        >
          Start Ordering Today
          <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
