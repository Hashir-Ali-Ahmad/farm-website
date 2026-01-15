'use client';

import { Leaf, ShieldCheck, Heart, Globe, ArrowRight, Quote, Users, Award, MapPin } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import clsx from "clsx";
import Link from "next/link";

// Animated value card
function ValueCard({ 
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
        "group relative bg-white p-8 rounded-3xl border border-gray-100 transition-all duration-700",
        "hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
      )}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      {/* Glow effect */}
      <div className="absolute -inset-px bg-gradient-to-br from-primary/20 via-transparent to-secondary/20 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative">
        <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 text-primary mb-6 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
          <Icon size={28} strokeWidth={1.5} />
        </div>
        <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors duration-300">{title}</h3>
        <p className="text-gray-500 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

// Stats counter
function StatItem({ value, label, index }: { value: string; label: string; index: number }) {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>();
  
  return (
    <div 
      ref={ref}
      className={clsx(
        "text-center transition-all duration-700",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      )}
      style={{ transitionDelay: `${index * 100}ms` }}
    >
      <div className="text-5xl lg:text-6xl font-black text-primary mb-2">{value}</div>
      <div className="text-gray-500 font-medium">{label}</div>
    </div>
  );
}

export default function AboutPage() {
  const { ref: missionRef, isVisible: missionVisible } = useScrollAnimation<HTMLDivElement>();
  const { ref: quoteRef, isVisible: quoteVisible } = useScrollAnimation<HTMLDivElement>();
  const { ref: teamRef, isVisible: teamVisible } = useScrollAnimation<HTMLDivElement>();

  const values = [
    { icon: Leaf, title: "100% Organic", desc: "No harmful chemicals or synthetic pesticides in any of our farming processes." },
    { icon: ShieldCheck, title: "Ethically Raised", desc: "Humane treatment and pasture-raised conditions for all our animals." },
    { icon: Heart, title: "Community Focus", desc: "Supporting local farmers and continuously giving back to our community." },
    { icon: Globe, title: "Eco-Friendly", desc: "Utilizing sustainable energy and advanced water management systems." }
  ];

  const stats = [
    { value: "10+", label: "Years Experience" },
    { value: "500+", label: "Happy Customers" },
    { value: "50+", label: "Local Farms" },
    { value: "100%", label: "Organic Certified" },
  ];

  const team = [
    { name: "Ahmed Malik", role: "Founder & CEO", image: "AM" },
    { name: "Fatima Khan", role: "Head of Operations", image: "FK" },
    { name: "Hassan Ali", role: "Farm Relations", image: "HA" },
  ];

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden bg-primary-dark">
        {/* Background layers */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary-dark via-primary to-primary-dark" />
          <div 
            className="absolute inset-0 opacity-20 bg-cover bg-center animate-ken-burns"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary-dark via-transparent to-primary-dark/50" />
        </div>

        {/* Floating decorations */}
        <div className="absolute top-1/4 left-[10%] animate-float opacity-20">
          <Leaf size={80} className="text-white" />
        </div>
        <div className="absolute bottom-1/4 right-[15%] animate-float-slow opacity-15">
          <div className="w-32 h-32 rounded-full border-2 border-white/30" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center py-20">
          <span 
            className="inline-block text-secondary-light font-bold text-sm uppercase tracking-widest mb-6 animate-fade-in-down"
            style={{ animationDelay: '200ms', animationFillMode: 'both' }}
          >
            Our Story
          </span>
          <h1 
            className="text-5xl sm:text-6xl lg:text-7xl font-black text-white mb-8 leading-tight animate-fade-in-up"
            style={{ animationDelay: '400ms', animationFillMode: 'both' }}
          >
            Our Farm,
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-secondary-light to-secondary">
              Your Family
            </span>
          </h1>
          <p 
            className="text-xl text-white/70 max-w-3xl mx-auto leading-relaxed animate-fade-in-up"
            style={{ animationDelay: '600ms', animationFillMode: 'both' }}
          >
            Dedicated to providing ethically raised livestock and fresh produce directly 
            from our sustainable pastures to your table. Quality you can taste, ethics you can trust.
          </p>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 z-10 animate-fade-in" style={{ animationDelay: '1000ms', animationFillMode: 'both' }}>
          <div className="flex flex-col items-center gap-2 text-white/50">
            <span className="text-xs font-medium uppercase tracking-widest">Discover</span>
            <div className="scroll-indicator" />
          </div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute -bottom-px left-0 right-0 z-10">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-12 sm:h-16 lg:h-20">
            <path d="M0 80L60 70C120 60 240 40 360 30C480 20 600 20 720 25C840 30 960 40 1080 45C1200 50 1320 50 1380 50L1440 50V80H0Z" fill="#f9fafb"/>
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <StatItem key={i} {...stat} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4">
          <div 
            ref={missionRef}
            className={clsx(
              "grid lg:grid-cols-2 gap-16 items-center transition-all duration-1000",
              missionVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
            )}
          >
            <div>
              <span className="inline-block text-primary font-bold text-sm uppercase tracking-widest mb-4">
                Our Mission
              </span>
              <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-8 leading-tight">
                Sustainable Farming for a 
                <span className="text-gradient-primary"> Better Future</span>
              </h2>
              <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
                <p>
                  Founded in 2010, FarmWhole started with a simple vision: to bridge the gap between 
                  rural sustainable farms and urban tables. We believe that everyone deserves access 
                  to food that is raised with respect for the animal and the environment.
                </p>
                <p>
                  Our livestock are raised on open pastures, free from unnecessary growth hormones 
                  and antibiotics. We follow traditional grazing methods combined with modern health 
                  monitoring to ensure the highest quality meat and poultry.
                </p>
              </div>
              <div className="flex flex-wrap gap-4 mt-8">
                <Link 
                  href="/products"
                  className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full font-bold hover:bg-primary-dark transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/20"
                >
                  Explore Products
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>

            {/* Image Grid */}
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="rounded-3xl overflow-hidden shadow-2xl transform hover:scale-105 transition-transform duration-500">
                    <img 
                      src="https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&q=80&w=600" 
                      alt="Farm animals" 
                      className="w-full h-48 object-cover"
                    />
                  </div>
                  <div className="rounded-3xl overflow-hidden shadow-xl transform hover:scale-105 transition-transform duration-500">
                    <img 
                      src="https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&q=80&w=600" 
                      alt="Green pastures" 
                      className="w-full h-64 object-cover"
                    />
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="rounded-3xl overflow-hidden shadow-xl transform hover:scale-105 transition-transform duration-500">
                    <img 
                      src="https://images.unsplash.com/photo-1594771804886-a933bb2d609b?auto=format&fit=crop&q=80&w=600" 
                      alt="Fresh produce" 
                      className="w-full h-64 object-cover"
                    />
                  </div>
                  <div className="rounded-3xl overflow-hidden shadow-2xl transform hover:scale-105 transition-transform duration-500">
                    <img 
                      src="https://images.unsplash.com/photo-1569288063643-5d29ad64df09?auto=format&fit=crop&q=80&w=600" 
                      alt="Farm landscape" 
                      className="w-full h-48 object-cover"
                    />
                  </div>
                </div>
              </div>
              {/* Decorative element */}
              <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-secondary/10 rounded-full -z-10" />
              <div className="absolute -top-8 -left-8 w-24 h-24 bg-primary/10 rounded-full -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="py-24 lg:py-32 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-gradient-radial-glow opacity-20 -translate-y-1/2" />
        
        <div className="max-w-7xl mx-auto px-4 relative">
          <div className="text-center mb-20">
            <span className="inline-block text-primary font-bold text-sm uppercase tracking-widest mb-4">
              Our Values
            </span>
            <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-6">
              What We <span className="text-gradient-primary">Stand For</span>
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              These core principles guide everything we do, from farm to table.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <ValueCard key={i} icon={v.icon} title={v.title} description={v.desc} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Quote Section */}
      <section className="py-24 lg:py-32 bg-primary-dark relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
        </div>
        
        <div 
          ref={quoteRef}
          className={clsx(
            "max-w-4xl mx-auto px-4 text-center relative z-10 transition-all duration-1000",
            quoteVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
          )}
        >
          <Quote size={60} className="text-white/20 mx-auto mb-8" />
          <blockquote className="text-2xl sm:text-3xl lg:text-4xl font-medium text-white leading-relaxed mb-12 italic">
            "We don't just sell meat; we provide a connection to the land. When you buy from FarmWhole, 
            you're supporting a food system that prioritizes health, taste, and the planet."
          </blockquote>
          <div className="flex items-center justify-center gap-4">
            <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center text-white font-bold text-xl">
              AM
            </div>
            <div className="text-left">
              <p className="font-bold text-white text-lg">Ahmed Malik</p>
              <p className="text-white/60">Founder & Head Shepherd</p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 lg:py-32">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="inline-block text-primary font-bold text-sm uppercase tracking-widest mb-4">
              Our Team
            </span>
            <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-6">
              Meet the <span className="text-gradient-primary">People</span>
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              Passionate individuals dedicated to bringing you the best farm products.
            </p>
          </div>

          <div 
            ref={teamRef}
            className={clsx(
              "grid sm:grid-cols-3 gap-8 max-w-4xl mx-auto transition-all duration-1000",
              teamVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
            )}
          >
            {team.map((member, i) => (
              <div 
                key={i}
                className="group text-center"
                style={{ transitionDelay: `${i * 150}ms` }}
              >
                <div className="relative mb-6 inline-block">
                  <div className="h-40 w-40 rounded-3xl bg-gradient-to-br from-primary to-primary-light flex items-center justify-center text-white font-bold text-4xl transition-all duration-500 group-hover:scale-105 group-hover:shadow-2xl group-hover:shadow-primary/30">
                    {member.image}
                  </div>
                  <div className="absolute -bottom-2 -right-2 h-12 w-12 bg-secondary rounded-xl flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                    <Award size={20} />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h3>
                <p className="text-gray-500">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl lg:text-5xl font-black text-gray-900 mb-6">
            Ready to Experience Our Quality?
          </h2>
          <p className="text-xl text-gray-500 mb-10">
            Browse our selection of premium farm products and taste the difference.
          </p>
          <Link 
            href="/products"
            className="inline-flex items-center gap-3 bg-primary text-white font-bold text-lg py-4 px-8 rounded-full transition-all duration-300 hover:bg-primary-dark hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/30"
          >
            Shop Now
            <ArrowRight size={20} />
          </Link>
        </div>
      </section>
    </div>
  );
}
