import ProductList from '@/components/products/ProductList';
import { headers } from 'next/headers';

async function getProducts() {
  // Absolute URL required for server-side fetch in server components if using local API
  // But usually we can query DB directly in Server Components if we want (better performance).
  // However, prompt asked for API routes. I'll use API or DB. 
  // Using DB directly avoids "localhost" issues in some envs, but API is cleaner separation.
  // I'll use DB directly to ensure data access works without running server fully in build.
  
  // Wait, I can't use mongoose models in client components, but this is a Server Page.
  // I'll use DB directly here.
  const { default: dbConnect } = await import('@/lib/db');
  const { default: Product } = await import('@/models/Product');
  await dbConnect();
  
  const products = await Product.find({}).sort({ createdAt: -1 }).lean();
  // Serialize for client
  return JSON.parse(JSON.stringify(products));
}

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Fresh Farm Products</h1>
      <ProductList products={products} />
    </div>
  );
}
