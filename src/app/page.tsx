import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] bg-gradient-to-b from-green-50 to-green-100 p-8">
      <main className="max-w-4xl w-full text-center space-y-8">
        <h1 className="text-5xl font-extrabold text-green-800 tracking-tight">
          FarmWhole
        </h1>
        <p className="text-xl text-gray-700 max-w-2xl mx-auto">
          Premium Farm-to-Table Wholesale & Retail Platform.
          <br />
          Sourcing the finest Poultry, Goat, and Cow products directly from the farm.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto mt-12">
          <Link 
            href="/products"
            className="flex flex-col items-center p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-green-100"
          >
            <span className="text-2xl mb-2">🐄</span>
            <h2 className="text-xl font-bold text-gray-800">Browse Products</h2>
            <p className="text-gray-600 mt-2">View our fresh inventory and place orders.</p>
          </Link>

          <Link 
            href="/admin"
            className="flex flex-col items-center p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-green-100"
          >
            <span className="text-2xl mb-2">⚙️</span>
            <h2 className="text-xl font-bold text-gray-800">Admin Portal</h2>
            <p className="text-gray-600 mt-2">Manage inventory, orders, and users.</p>
          </Link>
        </div>
      </main>
    </div>
  );
}