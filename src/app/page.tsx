'use client';

import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Users, ChevronDown, Leaf, Star, Sparkles } from "lucide-react";
import { useScrollAnimation, useStaggerAnimation } from "@/hooks/useScrollAnimation";
import clsx from "clsx";

// Animated text reveal component
function AnimatedText({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={clsx("inline-block overflow-hidden", className)}>
      <span 
        className="inline-block animate-fade-in-up"
        style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
      >
        {text}
      </span>
    </span>
  );
}

// Floating decoration component
function FloatingElement({ 
  children, 
  className, 
  delay = 0 
}: { 
  children: React.ReactNode; 
  className?: string; 
  delay?: number;
}) {
  return (
    <div 
      className={clsx("absolute pointer-events-none", className)}
      style={{ 
        animationDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// Feature card component
function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  index 
}: { 
  icon: any; 
  title: string; 
  description: string; 
  index: number;
}) {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  
  return (
    <div 
      ref={ref}
      className={clsx(
        "group relative bg-white p-8 rounded-3xl border border-gray-100 transition-all duration-500",
        "hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      )}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      {/* Gradient border on hover */}
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary/20 via-transparent to-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
      
      {/* Icon */}
      <div className="relative mb-6">
        <div className="h-16 w-16 bg-gradient-to-br from-primary/10 to-primary/5 text-primary rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
          <Icon size={28} strokeWidth={1.5} />
        </div>
        <div className="absolute -inset-2 bg-primary/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-500" />
      </div>
      
      {/* Content */}
      <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-primary transition-colors duration-300">
        {title}
      </h3>
      <p className="text-gray-500 leading-relaxed">
        {description}
      </p>
    </div>
  );
}

export default function Home() {
  const { ref: ctaRef, isVisible: ctaVisible } = useScrollAnimation<HTMLElement>();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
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
            className="flex flex-wrap justify-center gap-8 mt-16 animate-fade-in-up"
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

        {/* Scroll Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 animate-fade-in" style={{ animationDelay: '1500ms', animationFillMode: 'both' }}>
          <div className="flex flex-col items-center gap-2 text-white/50">
            <div className="scroll-indicator" />
            <span className="text-xs font-medium uppercase tracking-widest">Scroll</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 lg:py-32 bg-gradient-to-b from-white to-gray-50/50 relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-radial-glow opacity-30 -translate-y-1/2" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Section Header */}
          <div className="text-center mb-20">
            <span className="inline-block text-primary font-bold text-sm uppercase tracking-widest mb-4">
              Why Choose Us
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 mb-6">
              Farm Fresh <span className="text-gradient-primary">Excellence</span>
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              We bridge the gap between sustainable farming and quality wholesale, 
              bringing the best of nature directly to you.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={ShieldCheck}
              title="Quality Certified"
              description="Every product is meticulously vetted for quality, ensuring you receive only the healthiest, freshest cuts available."
              index={0}
            />
            <FeatureCard
              icon={Truck}
              title="Reliable Logistics"
              description="Our efficient cold-chain delivery network ensures your orders arrive fresh, maintaining optimal temperature throughout transit."
              index={1}
            />
            <FeatureCard
              icon={Users}
              title="Wholesale Pricing"
              description="Competitive tiered pricing designed for bulk buyers, restaurants, and retailers seeking premium quality at scale."
              index={2}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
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

      {/* Footer */}
      <footer className="bg-white text-primary py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {/* Brand */}
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-2xl bg-primary text-white">
                  <Leaf size={24} />
                </div>
                <span className="font-extrabold text-2xl">
                  Farm<span className="text-secondary">Whole</span>
                </span>
              </Link>
              <p className="text-gray-400 leading-relaxed max-w-md">
                Premium farm-to-table products sourced directly from sustainable local farms. 
                Quality you can taste, ethics you can trust.
              </p>
            </div>
            
            {/* Quick Links */}
            <div>
              <h4 className="font-bold text-lg mb-4">Quick Links</h4>
              <ul className="space-y-3">
                {['Home', 'Products', 'About', 'Contact'].map((link) => (
                  <li key={link}>
                    <Link 
                      href={link === 'Home' ? '/' : `/${link.toLowerCase()}`}
                      className="text-gray-400 hover:text-white transition-colors duration-300"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Contact */}
            <div>
              <h4 className="font-bold text-lg mb-4">Contact</h4>
              <ul className="space-y-3 text-gray-400">
                <li>info@farmwhole.com</li>
                <li>+92 300 1234567</li>
                <li>Lahore, Pakistan</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500 text-sm">
            <p>© 2024 FarmWhole. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
