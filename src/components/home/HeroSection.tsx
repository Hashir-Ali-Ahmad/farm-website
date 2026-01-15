'use client';

import Link from "next/link";
import { ArrowRight, Leaf, Star, Sparkles } from "lucide-react";
import AnimatedText from "@/components/ui/AnimatedText";
import FloatingElement from "@/components/ui/FloatingElement";

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-primary-dark">
      {/* Animated Background */}
      <div className="absolute inset-0 z-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-dark via-primary to-primary-dark" />
        
        {/* Animated mesh gradient */}
        <div className="absolute inset-0 opacity-30 gradient-mesh" />
        
        {/* Background image with Ken Burns effect */}
        <div 
          className="absolute inset-0 opacity-20 bg-cover bg-center animate-ken-burns"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')" }}
        />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary-dark via-transparent to-primary-dark/50" />
      </div>

      {/* Floating Elements */}
      <FloatingElement className="top-1/4 left-[10%] animate-float opacity-20" delay={0}>
        <Leaf size={60} className="text-white" />
      </FloatingElement>
      <FloatingElement className="top-1/3 right-[15%] animate-float-slow opacity-15" delay={1000}>
        <div className="w-24 h-24 rounded-full border-2 border-white/30" />
      </FloatingElement>
      <FloatingElement className="bottom-1/4 left-[20%] animate-float opacity-10" delay={500}>
        <Star size={40} className="text-secondary-light" />
      </FloatingElement>
      <FloatingElement className="top-1/2 right-[8%] animate-float-slow opacity-20" delay={1500}>
        <Sparkles size={50} className="text-white" />
      </FloatingElement>
      <FloatingElement className="bottom-1/3 right-[25%] animate-float opacity-15" delay={800}>
        <div className="w-16 h-16 rounded-2xl rotate-45 border-2 border-white/20" />
      </FloatingElement>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-20">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-5 py-2 mb-8 animate-fade-in-down" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
          <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white/90 text-sm font-medium">Premium Farm-to-Table Experience</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tight text-white mb-8 leading-[1.1]">
          <AnimatedText text="Farm Fresh." delay={400} />
          <br />
          <span className="relative inline-block">
            <AnimatedText 
              text="Delivered Daily." 
              className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-light via-secondary to-secondary-light animate-gradient"
              delay={600} 
            />
          </span>
        </h1>

        {/* Subheading */}
        <p 
          className="text-lg sm:text-xl lg:text-2xl text-white/70 max-w-3xl mx-auto mb-12 leading-relaxed animate-fade-in-up"
          style={{ animationDelay: '800ms', animationFillMode: 'both' }}
        >
          Experience the finest ethically raised poultry, goat, and cow products, 
          sourced directly from sustainable local farms to your doorstep.
        </p>

        {/* CTA Buttons */}
        <div 
          className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up"
          style={{ animationDelay: '1000ms', animationFillMode: 'both' }}
        >
          <Link 
            href="/products"
            className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-full bg-white text-primary-dark overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-white/25 hover:-translate-y-1"
          >
            <span className="relative z-10 flex items-center gap-2">
              Browse Products
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-white via-gray-100 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </Link>
          
          <Link 
            href="/about"
            className="group inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-full border-2 border-white/30 text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/10 hover:border-white/50"
          >
            Our Story
          </Link>
        </div>

        {/* Trust badges */}
        <div 
          className="flex flex-wrap justify-center gap-8 mt-16 mb-8 animate-fade-in-up"
          style={{ animationDelay: '1200ms', animationFillMode: 'both' }}
        >
          {[
            { value: '500+', label: 'Happy Customers' },
            { value: '100%', label: 'Organic' },
            { value: '24/7', label: 'Fresh Delivery' },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-3xl font-black text-white">{stat.value}</div>
              <div className="text-sm text-white/60 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute -bottom-px left-0 right-0 z-10">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-12 sm:h-16 lg:h-20">
          <path d="M0 80L60 70C120 60 240 40 360 30C480 20 600 20 720 25C840 30 960 40 1080 45C1200 50 1320 50 1380 50L1440 50V80H0Z" fill="white"/>
        </svg>
      </div>
    </section>
  );
}
