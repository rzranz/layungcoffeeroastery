'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import { PRODUCTS, CATEGORIES } from '@/constants'; // Pastikan path ini benar, atau ganti '../constants'
import { Category } from '@/types'; // Pastikan path ini benar, atau ganti '../types'

export const ProductsSection = () => {
  const [filter, setFilter] = useState<Category>("All");

  const filteredProducts = filter === "All" 
    ? PRODUCTS 
    : PRODUCTS.filter(product => product.category === filter);

  return (
    <section id="products" className="py-24 bg-[#F9F9F9]">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="font-serif text-4xl font-bold text-[#1A3C34] mb-4">Produk Unggulan Kami</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Nikmati berbagai pilihan kopi premium, dari beans berkualitas tinggi hingga minuman signature.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-12">
            {CATEGORIES.map((cat) => (
                <button 
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                        filter === cat 
                        ? 'bg-[#1A3C34] text-white border-[#1A3C34]' 
                        : 'bg-white text-gray-600 border-gray-300 hover:border-[#1A3C34] hover:text-[#1A3C34]'
                    }`}
                >
                    {cat}
                </button>
            ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 min-h-[400px]">
          <AnimatePresence mode='popLayout'>
            {filteredProducts.map((item) => (
                <motion.div 
                  layout
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow group h-full flex flex-col"
                >
                  <div className="relative h-64 overflow-hidden bg-gray-200">
                    <Image 
                        src={item.image} 
                        alt={item.name} 
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    {item.tag && (
                    <span className="absolute top-4 right-4 bg-[#1A3C34] text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider z-10">
                        {item.tag}
                    </span>
                    )}
                  </div>
                  <div className="p-8 flex flex-col flex-grow">
                    <div className="text-sm text-[#1A3C34] font-semibold mb-2">{item.category}</div>
                    <h3 className="font-serif text-2xl font-bold text-gray-900 mb-3">{item.name}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3 flex-grow">
                        {item.description}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
                        <span className="font-bold text-gray-900">{item.price}</span>
                        <button className="text-[#1A3C34] hover:bg-[#1A3C34] hover:text-white p-2 rounded-full transition-colors border border-[#1A3C34]/20" aria-label="Add to cart">
                            <ShoppingBag size={20} />
                        </button>
                    </div>
                  </div>
                </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};