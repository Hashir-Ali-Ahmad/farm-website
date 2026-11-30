import ProductList from '@/components/products/ProductList';
import { Leaf, Sparkles, Shield, Truck } from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getProducts() {
  const { default: dbConnect } = await import('@/lib/db');
  const { default: Product } = await import('@/models/Product');
  await dbConnect();
  
  const products = await Product.find({}).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(products));
}

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div className="min-h-screen bg-[#fdfcf8]">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#2d4a22] via-[#1b3115] to-[#2d4a22]" />
        <div className="absolute inset-0 opacity-20 gradient-mesh" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1b3115] via-transparent to-transparent" />
        
        {/* Floating Elements */}
        <div className="absolute top-1/4 left-[10%] animate-float opacity-10">
          <Leaf size={80} className="text-white" />
        </div>
        <div className="absolute bottom-1/4 right-[15%] animate-float-delayed opacity-10">
          <Sparkles size={60} className="text-white" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-xs font-bold uppercase tracking-widest mb-6 border border-white/10">
              <Leaf size={14} />
              Fresh From Our Farm
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight mb-6">
              Farm-Fresh
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#a68466] via-[#e8e6d9] to-[#a68466] animate-gradient">
                Product Catalog
              </span>
            </h1>
            <p className="text-lg text-white/70 font-medium max-w-2xl mx-auto leading-relaxed">
              Discover our selection of ethically raised, sustainably sourced produce. 
              Fresh from farm to your table within 24 hours.
            </p>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-12">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-xs font-bold border border-white/10">
              <Shield size={14} className="text-[#a68466]" />
              Quality Guaranteed
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-xs font-bold border border-white/10">
              <Truck size={14} className="text-[#a68466]" />
              Fast Delivery
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/80 text-xs font-bold border border-white/10">
              <Sparkles size={14} className="text-[#a68466]" />
              100% Fresh
            </div>
          </div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute -bottom-px left-0 right-0">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-12 sm:h-16 lg:h-20">
            <path d="M0 80L60 70C120 60 240 40 360 30C480 20 600 20 720 25C840 30 960 40 1080 45C1200 50 1320 50 1380 50L1440 50V80H0Z" fill="#fdfcf8"/>
          </svg>
        </div>
      </section>

      {/* Products Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="text-3xl font-black text-[#1b3115] tracking-tight">
                Our Products
              </h2>
              <p className="text-[#8c6b4f] font-bold mt-1">
                {products.length} items available
              </p>
            </div>
          </div>

          <ProductList products={products} />
        </div>
      </section>
    </div>
  );
}
