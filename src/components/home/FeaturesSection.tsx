'use client';

import { ShieldCheck, Truck, Users } from "lucide-react";
import FeatureCard from "./FeatureCard";

export default function FeaturesSection() {
  return (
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
  );
}
