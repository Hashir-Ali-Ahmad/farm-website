'use client';

import { signIn } from 'next-auth/react';
import { Leaf, Sparkles, LogIn } from 'lucide-react';
import AnimatedText from '@/components/ui/AnimatedText';
import FloatingElement from '@/components/ui/FloatingElement';

export default function LoginPage() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-primary-dark">
      {/* Animated Background - Shared with Hero */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-dark via-primary to-primary-dark" />
        <div className="absolute inset-0 opacity-30 gradient-mesh" />
        <div 
          className="absolute inset-0 opacity-20 bg-cover bg-center animate-ken-burns"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-dark via-transparent to-primary-dark/50" />
      </div>

      {/* Floating Elements */}
      <FloatingElement className="top-10 left-[10%] animate-float opacity-20" delay={0}>
        <Leaf size={40} className="text-white" />
      </FloatingElement>
      <FloatingElement className="bottom-10 right-[10%] animate-float-slow opacity-20" delay={1000}>
        <Sparkles size={40} className="text-white" />
      </FloatingElement>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md px-4">
        <div className="glass-dark rounded-[48px] p-8 md:p-12 shadow-2xl border border-white/10 animate-fade-in-up">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center p-4 bg-white/10 rounded-3xl mb-6 animate-scale-in">
              <Leaf size={40} className="text-secondary-light" />
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-3">
              <AnimatedText text="Welcome Back" delay={200} />
            </h1>
            <p className="text-white/60 font-medium">Continue your farm-to-table journey</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => signIn('google', { callbackUrl: '/' })}
              className="w-full flex items-center justify-center gap-4 bg-white text-primary-dark py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-white/20 hover:-translate-y-1 active:translate-y-0 group"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.67-.35-1.39-.35-2.09s.13-1.42.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
            <p className="text-[10px] text-white/40 text-center uppercase tracking-widest font-black mt-8">
              Only @gmail.com accounts supported
            </p>
          </div>

          {/* Footer Decoration */}
          <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-center gap-2 opacity-30">
            <div className="h-1 w-1 rounded-full bg-white" />
            <div className="h-1 w-12 rounded-full bg-white/50" />
            <div className="h-1 w-1 rounded-full bg-white" />
          </div>
        </div>
      </div>

      {/* Decorative Wave */}
      <div className="absolute bottom-0 left-0 right-0 opacity-10">
        <svg viewBox="0 0 1440 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 200L48 186.7C96 173.3 192 146.7 288 143.3C384 140 480 160 576 160C672 160 768 140 864 126.7C960 113.3 1056 106.7 1152 110C1248 113.3 1344 126.7 1392 133.3L1440 140V200H1392C1344 200 1248 200 1152 200C1056 200 960 200 864 200C768 200 672 200 576 200C480 200 384 200 288 200C192 200 96 200 48 200H0Z" fill="white"/>
        </svg>
      </div>
    </div>
  );
}
