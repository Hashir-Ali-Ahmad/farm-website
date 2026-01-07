import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Users } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-primary-dark text-white py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center mix-blend-overlay"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center lg:text-left">
          <div className="lg:max-w-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              Premium Farm-to-Table <br />
              <span className="text-secondary-light">Wholesale & Retail.</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 mb-8 leading-relaxed">
              Sourcing the finest ethically raised poultry, goat, and cow products directly from local sustainable farms to your doorstep.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link 
                href="/products"
                className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-bold rounded-full text-primary-dark bg-white hover:bg-gray-100 md:text-lg transition-transform hover:-translate-y-1 shadow-lg"
              >
                Browse Products
                <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
              </Link>
              <Link 
                href="/about"
                className="inline-flex items-center justify-center px-8 py-4 border border-gray-500 text-base font-bold rounded-full text-white hover:bg-white/10 md:text-lg transition-colors"
              >
                Our Values
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-primary-dark sm:text-4xl">Why Choose FarmWhole?</h2>
            <p className="mt-4 text-xl text-gray-500">We bridge the gap between sustainable farming and quality wholesale.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center p-6 bg-accent/20 rounded-2xl">
              <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Quality Certified</h3>
              <p className="text-gray-600">Every product is vetted for quality, ensuring you receive only the healthiest cuts.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-accent/20 rounded-2xl">
              <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                <Truck size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Reliable Logistics</h3>
              <p className="text-gray-600">Efficient cold-chain delivery network to keep your wholesale orders fresh.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-accent/20 rounded-2xl">
              <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                <Users size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Wholesale Pricing</h3>
              <p className="text-gray-600">Competitive tiered pricing for bulk buyers, restaurants, and retailers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-secondary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to stock up?</h2>
          <p className="text-lg text-secondary-light mb-8 max-w-2xl mx-auto text-white/80">
            Join hundreds of happy businesses and families who trust us for their farm produce.
          </p>
          <Link 
            href="/products"
            className="inline-block bg-white text-secondary font-bold py-3 px-8 rounded-full hover:bg-gray-100 transition-colors shadow-md"
          >
            Start Ordering Today
          </Link>
        </div>
      </section>
    </div>
  );
}
