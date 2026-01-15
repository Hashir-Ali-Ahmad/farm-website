'use client';

import { formatCurrency } from '@/lib/format';
import { useSession } from 'next-auth/react';
import { useCart } from '@/context/CartContext';
import { useState, useEffect } from 'react';
import { ShoppingCart, Package, Info, AlertTriangle, Eye, X, CheckCircle2, Search, Filter, ArrowUpDown, Check } from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import clsx from 'clsx';

type Product = {
  _id: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  wholesalePrice?: number;
  unit: string;
  moq: number;
  image?: string;
  createdAt: string;
  salesCount?: number;
};

let socket: Socket;

export default function ProductList({ products }: { products: Product[] }) {
  const { data: session } = useSession();
  const { addToCart } = useCart();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [localProducts, setLocalProducts] = useState<Product[]>(products);
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('default');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL');
  const [showFilters, setShowFilters] = useState(false);
  // Calculate dynamic max price from currently loaded products
  const currentMaxPrice = localProducts.length > 0 
    ? Math.max(...localProducts.map(p => {
        const pPrice = p.price || 0;
        const pWholesale = p.wholesalePrice || 0;
        return Math.max(pPrice, pWholesale);
      }))
    : 10000;

  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(currentMaxPrice);

  // Sync maxPrice if it was at the previous max and a new more expensive product is added
  useEffect(() => {
    if (maxPrice < currentMaxPrice) {
      // If the user hasn't manually lowered the max price (it was at previous max), expand it
      // For simplicity, if we are at "default" or "all" we should show everything
      // But we don't want to override user's manual filter if they specifically chose a lower max
      // However, for the first-time setup or after "clear all", we want to stay synced.
    }
  }, [currentMaxPrice]);

  // Get unique categories from products
  const categories = ['ALL', ...new Set(localProducts.map(p => p.category))];

  const getPrice = (product: Product) => {
    if (session?.user?.role === 'WHOLESALE' && product.wholesalePrice) {
      return product.wholesalePrice;
    }
    return product.price;
  };

  // Filter and sort products
  const filteredProducts = localProducts
    .filter(product => {
      // Search filter
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.description?.toLowerCase().includes(searchQuery.toLowerCase()));
      
      // Category filter
      const matchesCategory = categoryFilter === 'ALL' || product.category === categoryFilter;
      
      // Availability filter
      const stock = inventory[product._id] || 0;
      const matchesAvailability = 
        availabilityFilter === 'ALL' ||
        (availabilityFilter === 'IN_STOCK' && stock > 0) ||
        (availabilityFilter === 'OUT_OF_STOCK' && stock < 1);
      
      // Price range filter
      const currentPrice = getPrice(product);
      const matchesPrice = currentPrice >= minPrice && currentPrice <= maxPrice;
      
      return matchesSearch && matchesCategory && matchesAvailability && matchesPrice;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price_low':
          return getPrice(a) - getPrice(b);
        case 'price_high':
          return getPrice(b) - getPrice(a);
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'name_desc':
          return b.name.localeCompare(a.name);
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'popularity':
          return (b.salesCount || 0) - (a.salesCount || 0);
        default:
          return 0;
      }
    });

  useEffect(() => {
    socket = io();

    // Fetch initial inventory
    fetch('/api/inventory')
      .then(res => res.json())
      .then(data => {
        const invMap: Record<string, number> = {};
        data.forEach((item: any) => {
          const pId = typeof item.product === 'string' ? item.product : item.product?._id;
          if (pId) invMap[pId] = item.quantity;
        });
        setInventory(invMap);
      });

    socket.on('product-update', (updatedProduct: Product) => {
      setLocalProducts((prev) => {
        const index = prev.findIndex((p) => p._id === updatedProduct._id);
        if (index > -1) {
          const newProducts = [...prev];
          newProducts[index] = updatedProduct;
          return newProducts;
        } else {
          // If a new product is added, and its price is higher than current maxPrice, 
          // we might want to expand maxPrice so it's visible.
          const prodPrice = Math.max(updatedProduct.price, updatedProduct.wholesalePrice || 0);
          setMaxPrice(currentMax => Math.max(currentMax, prodPrice));
          return [updatedProduct, ...prev];
        }
      });
      // Update selected product if it's currently open
      if (selectedProduct && selectedProduct._id === updatedProduct._id) {
        setSelectedProduct(updatedProduct);
      }
    });

    socket.on('product-delete', (productId: string) => {
      setLocalProducts((prev) => prev.filter((p) => p._id !== productId));
      if (selectedProduct && selectedProduct._id === productId) {
        setSelectedProduct(null);
      }
    });

    socket.on('inventory-update', (updatedInventory: any) => {
      const pId = typeof updatedInventory.product === 'string' 
        ? updatedInventory.product 
        : updatedInventory.product._id;
      setInventory(prev => ({ ...prev, [pId]: updatedInventory.quantity }));
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, [selectedProduct]);



  const handleQuantityChange = (id: string, value: number) => {
    setQuantities(prev => ({ ...prev, [id]: value }));
  };

  const handleAddToCart = (product: Product) => {
    const qty = quantities[product._id] || product.moq;
    const stock = inventory[product._id] || 0;

    if (qty < product.moq) {
      alert(`Minimum order quantity for ${product.name} is ${product.moq} ${product.unit}`);
      return;
    }

    if (qty > stock) {
      alert(`Sorry, we only have ${stock} ${product.unit} of ${product.name} in stock.`);
      return;
    }
    
    addToCart({
      productId: product._id,
      name: product.name,
      price: getPrice(product),
      quantity: qty,
      moq: product.moq,
      image: product.image
    });
    alert('Added to cart!');
  };

  // Helper to render add to cart controls (reused in card and modal)
  const renderAddToCartControls = (product: Product, showFullControls = true) => {
    const stock = inventory[product._id] || 0;
    const isOutOfStock = stock < 1;
    const currentQty = quantities[product._id] || product.moq;

    return (
      <div className="flex gap-2 w-full">
        {/* Quantity Stepper */}
        <div className={clsx(
          "flex items-center rounded-xl overflow-hidden border transition-all shrink-0",
          isOutOfStock ? "bg-gray-50 border-gray-100" : "bg-gray-100 border-gray-200"
        )}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (currentQty > product.moq) handleQuantityChange(product._id, currentQty - 1);
            }}
            className="px-3 py-2 text-gray-600 hover:bg-gray-200 hover:text-primary transition-colors font-bold text-lg disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={currentQty <= product.moq || isOutOfStock}
          >
            −
          </button>
          <input
            type="number"
            min={product.moq}
            max={stock}
            value={currentQty}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => handleQuantityChange(product._id, parseInt(e.target.value) || product.moq)}
            className="w-12 bg-transparent text-center font-bold text-sm border-0 focus:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none disabled:opacity-30"
            disabled={isOutOfStock}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (currentQty < stock) handleQuantityChange(product._id, currentQty + 1);
            }}
            className="px-3 py-2 text-gray-600 hover:bg-gray-200 hover:text-primary transition-colors font-bold text-lg disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={isOutOfStock || currentQty >= stock}
          >
            +
          </button>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleAddToCart(product);
          }}
          disabled={!session || isOutOfStock}
          className={clsx(
            "flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-sm font-bold shadow-sm transition-all",
            session && !isOutOfStock
              ? "bg-primary text-white hover:bg-primary-dark hover:shadow-md active:scale-95" 
              : "bg-gray-100 text-gray-400 cursor-not-allowed"
          )}
          style={session && !isOutOfStock ? { backgroundColor: '#2d4a22' } : {}}
        >
          {!isOutOfStock && <ShoppingCart size={18} />}
          {session ? (isOutOfStock ? 'Sold Out' : 'Add') : 'Login'}
        </button>
      </div>
    );
  };

  return (
    <>
      {/* Search and Filter Bar */}
      <div className="mb-8 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8c6b4f]" />
          <input
            type="text"
            placeholder="Search products by name, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl text-sm font-medium focus:border-[#2d4a22] focus:ring-2 focus:ring-[#2d4a22]/10 outline-none transition-all shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={16} className="text-gray-400" />
            </button>
          )}
        </div>

        {/* Filter Toggle & Quick Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={clsx(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl border font-bold text-sm transition-all",
              showFilters 
                ? "bg-[#2d4a22] text-white border-[#2d4a22]" 
                : "bg-white border-gray-200 text-[#1b3115] hover:border-[#2d4a22]/30"
            )}
          >
            <Filter size={16} />
            Filters
            {(categoryFilter !== 'ALL' || availabilityFilter !== 'ALL') && (
              <span className="h-2 w-2 bg-[#8c6b4f] rounded-full" />
            )}
          </button>

          {/* Sort Dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl font-bold text-sm text-[#1b3115] hover:border-[#2d4a22]/30 transition-all">
              <ArrowUpDown size={16} />
              {sortBy === 'default' && 'Sort by'}
              {sortBy === 'price_low' && 'Price: Low to High'}
              {sortBy === 'price_high' && 'Price: High to Low'}
              {sortBy === 'name_asc' && 'Name: A-Z'}
              {sortBy === 'name_desc' && 'Name: Z-A'}
              {sortBy === 'newest' && 'Newest Arrivals'}
              {sortBy === 'popularity' && 'Most Popular'}
            </button>
            <div className="absolute top-full left-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 min-w-[180px] py-2">
              {[
                { value: 'default', label: 'Default' },
                { value: 'popularity', label: 'Most Popular' },
                { value: 'newest', label: 'Newest Arrivals' },
                { value: 'price_low', label: 'Price: Low to High' },
                { value: 'price_high', label: 'Price: High to Low' },
                { value: 'name_asc', label: 'Name: A-Z' },
                { value: 'name_desc', label: 'Name: Z-A' },
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setSortBy(option.value)}
                  className={clsx(
                    "w-full text-left px-4 py-2 text-sm font-medium transition-colors flex items-center justify-between",
                    sortBy === option.value 
                      ? "bg-[#2d4a22]/10 text-[#2d4a22]" 
                      : "text-gray-600 hover:bg-gray-50"
                  )}
                >
                  {option.label}
                  {sortBy === option.value && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>

          {/* Results Count */}
          <span className="text-sm text-[#8c6b4f] font-medium ml-auto">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
            {(categoryFilter !== 'ALL' || availabilityFilter !== 'ALL' || searchQuery || minPrice > 0 || maxPrice < currentMaxPrice) && ' (filtered)'}
          </span>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm animate-in slide-in-from-top-2 duration-200">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Category Filter */}
              <div>
                <label className="text-xs font-black text-[#8c6b4f] uppercase tracking-widest mb-3 block">Category</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={clsx(
                        "px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all",
                        categoryFilter === cat
                          ? "bg-[#2d4a22] text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      )}
                    >
                      {cat === 'ALL' ? 'All' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <label className="text-xs font-black text-[#8c6b4f] uppercase tracking-widest mb-3 block">Price Range</label>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400">Rs</span>
                      <input 
                        type="number" 
                        value={minPrice} 
                        onChange={(e) => setMinPrice(Number(e.target.value))}
                        className="w-full pl-7 pr-2 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-xs font-bold focus:bg-white focus:border-[#2d4a22] outline-none"
                      />
                    </div>
                    <span className="text-gray-300">-</span>
                    <div className="relative flex-1">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400">Rs</span>
                      <input 
                        type="number" 
                        value={maxPrice} 
                        onChange={(e) => setMaxPrice(Number(e.target.value))}
                        className="w-full pl-7 pr-2 py-1.5 bg-gray-50 border border-gray-100 rounded-lg text-xs font-bold focus:bg-white focus:border-[#2d4a22] outline-none"
                      />
                    </div>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max={currentMaxPrice} 
                    step="100"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#2d4a22]"
                  />
                </div>
              </div>

              {/* Availability Filter */}
              <div>
                <label className="text-xs font-black text-[#8c6b4f] uppercase tracking-widest mb-3 block">Availability</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'ALL', label: 'All' },
                    { value: 'IN_STOCK', label: 'In Stock' },
                    { value: 'OUT_OF_STOCK', label: 'Out of Stock' },
                  ].map(option => (
                    <button
                      key={option.value}
                      onClick={() => setAvailabilityFilter(option.value)}
                      className={clsx(
                        "px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wide transition-all",
                        availabilityFilter === option.value
                          ? "bg-[#2d4a22] text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('ALL');
                    setSortBy('default');
                    setAvailabilityFilter('ALL');
                    setMinPrice(0);
                    setMaxPrice(currentMaxPrice);
                    setShowFilters(false);
                  }}
                  className="px-4 py-2 text-xs font-black text-[#8c6b4f] hover:text-[#2d4a22] uppercase tracking-widest transition-colors flex items-center gap-2 border border-dashed border-gray-200 rounded-xl w-full justify-center hover:border-[#2d4a22]"
                >
                  <X size={14} /> Clear all
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* No Results */}
      {filteredProducts.length === 0 && (
        <div className="text-center py-16 bg-white rounded-3xl border border-gray-100">
          <Package size={48} className="mx-auto text-gray-200 mb-4" />
          <h3 className="text-lg font-bold text-[#1b3115] mb-2">No products found</h3>
          <p className="text-[#8c6b4f] text-sm mb-4">Try adjusting your search or filters</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('ALL');
              setAvailabilityFilter('ALL');
              setMinPrice(0);
              setMaxPrice(currentMaxPrice);
              setShowFilters(false);
            }}
            className="text-sm font-bold text-[#2d4a22] hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredProducts.map((product) => {
          const isWholesale = session?.user.role === 'WHOLESALE' && product.wholesalePrice;
          const currentPrice = getPrice(product);
          const stock = inventory[product._id] || 0;
          const isOutOfStock = stock < 1;
          const isLowStock = stock > 0 && stock < 10;

          return (
            <div 
              key={product._id} 
              onClick={() => setSelectedProduct(product)}
              className="group bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden cursor-pointer"
            >
              <div className="relative h-56 w-full overflow-hidden bg-gray-100">
                 {product.image ? (
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className={clsx(
                      "h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500",
                      isOutOfStock && "opacity-50 grayscale"
                    )}
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center text-gray-400">
                    <Package size={48} className="mb-2 opacity-50" />
                    <span className="text-sm font-medium">No Image</span>
                  </div>
                )}
                
                <div className="absolute top-3 left-3 flex gap-2">
                   <span className="inline-block px-3 py-1 text-xs font-bold tracking-wider text-white bg-primary/90 backdrop-blur-sm rounded-full uppercase shadow-sm">
                    {product.category}
                  </span>
                </div>

                {isOutOfStock && (
                  <div className="absolute inset-0 flex items-center justify-center bg-primary-dark/10 backdrop-blur-[4px] transition-all duration-500">
                    <div className="bg-white/90 backdrop-blur-2xl px-6 py-3 rounded-2xl shadow-2xl border border-white/50 flex flex-col items-center gap-1.5 transform scale-95 animate-in fade-in zoom-in duration-700">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8c6b4f] animate-pulse" />
                        <span className="text-[#8c6b4f] font-black text-[10px] uppercase tracking-[0.3em]">Restocking</span>
                      </div>
                      <span className="text-primary-dark font-black text-xs uppercase tracking-widest">Sold Out</span>
                    </div>
                  </div>
                )}
                
                {/* View Details Overlay on Hover */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full font-bold text-xs shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    View Details
                  </div>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="mb-2">
                  <h3 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-primary transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mt-1 h-10">
                    {product.description || "Fresh farm produce directly to your table."}
                  </p>
                </div>

                <div className="mt-auto pt-4 border-t border-gray-50">
                  <div className="flex justify-between items-baseline mb-3">
                    <div className="flex flex-col">
                      <span className={clsx(
                        "text-2xl font-extrabold transition-colors",
                        isOutOfStock ? "text-gray-400" : "text-primary-dark"
                      )}>
                        {formatCurrency(currentPrice)}
                      </span>
                      <span className="text-xs text-gray-400 font-medium">per {product.unit}</span>
                    </div>
                    {isWholesale && !isOutOfStock && (
                      <div className="text-right">
                         <span className="block text-xs text-secondary font-bold bg-secondary/10 px-2 py-1 rounded">
                           Wholesale
                         </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <div className="flex items-center gap-1 text-gray-500 bg-gray-50 px-2 py-1 rounded-lg">
                        <Info size={12} />
                        <span>MOQ: {product.moq} {product.unit}</span>
                      </div>
                      {stock > 0 ? (
                        <div className={clsx(
                          "flex items-center gap-1 px-2 py-1 rounded-lg",
                          isLowStock ? "text-orange-700 bg-orange-50" : "text-green-700 bg-green-50"
                        )}>
                          {isLowStock && <AlertTriangle size={12} />}
                          <span>{stock} left</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 px-2 py-1 bg-gray-50 rounded-lg">Out of Stock</span>
                      )}
                    </div>

                    {renderAddToCartControls(product)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-300"
            onClick={() => setSelectedProduct(null)}
          />
          
          <div className="bg-white rounded-[40px] w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300 flex flex-col md:flex-row">
            <button 
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur-sm text-gray-500 hover:text-gray-900 rounded-full transition-all hover:bg-white shadow-sm"
            >
              <X size={24} />
            </button>

            {/* Image Section */}
            <div className="w-full md:w-1/2 h-64 md:h-auto bg-gray-100 relative">
              {selectedProduct.image ? (
                <img 
                  src={selectedProduct.image} 
                  alt={selectedProduct.name} 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <Package size={64} className="mb-4 opacity-50" />
                  <span className="text-lg font-medium">No Image Available</span>
                </div>
              )}
              <div className="absolute top-6 left-6">
                 <span className="inline-block px-4 py-1.5 text-sm font-bold tracking-wider text-white bg-primary/90 backdrop-blur-md rounded-full uppercase shadow-lg">
                  {selectedProduct.category}
                </span>
              </div>
            </div>

            {/* Details Section */}
            <div className="w-full md:w-1/2 p-8 md:p-10 flex flex-col overflow-y-auto">
              <div>
                <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-2 leading-tight">
                  {selectedProduct.name}
                </h2>
                <div className="flex items-center gap-2 mb-6">
                  <span className="text-primary font-bold text-sm bg-primary/10 px-3 py-1 rounded-full">
                    Fresh from Farm
                  </span>
                  {(inventory[selectedProduct._id] || 0) > 0 ? (
                    <span className="text-green-700 font-bold text-sm bg-green-50 px-3 py-1 rounded-full flex items-center gap-1">
                      <CheckCircle2 size={14} /> In Stock
                    </span>
                  ) : (
                    <span className="text-red-700 font-bold text-sm bg-red-50 px-3 py-1 rounded-full">
                      Out of Stock
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-2 mb-8 border-b border-gray-100 pb-8">
                  <span className="text-4xl font-black text-primary-dark">
                    {formatCurrency(getPrice(selectedProduct))}
                  </span>
                  <span className="text-lg text-gray-400 font-medium">/ {selectedProduct.unit}</span>
                </div>

                <div className="space-y-4 mb-8">
                  <h4 className="text-sm font-black text-gray-900 uppercase tracking-widest">Description</h4>
                  <p className="text-gray-600 leading-relaxed text-base">
                    {selectedProduct.description || "Experience the finest quality farm produce, ethically raised and sourced directly from sustainable local farms to your doorstep."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-gray-50 p-4 rounded-2xl">
                    <span className="text-xs font-bold text-gray-400 uppercase block mb-1">Min Order</span>
                    <span className="text-lg font-black text-gray-900">{selectedProduct.moq} {selectedProduct.unit}</span>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-2xl">
                    <span className="text-xs font-bold text-gray-400 uppercase block mb-1">Available</span>
                    <span className="text-lg font-black text-gray-900">{inventory[selectedProduct._id] || 0} {selectedProduct.unit}</span>
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-6 border-t border-gray-100">
                {renderAddToCartControls(selectedProduct)}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}