'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Image from 'next/image';

export const AboutSection = () => {
  return (
    <section id="about" className="py-24 bg-white">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center gap-16">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="w-full md:w-1/2 relative"
          >
            {/* Abstract Decor */}
            <div className="absolute -top-4 -left-4 w-24 h-24 bg-[#1A3C34]/10 rounded-full -z-10"></div>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-gray-100 h-[400px]">
              <Image 
                src="https://images.unsplash.com/photo-1507226983735-a838615193b0?auto=format&fit=crop&q=80&w=1000" 
                alt="Barista Layung Coffee" 
                fill
                className="object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="absolute -bottom-6 -right-6 bg-[#1A3C34] p-6 rounded-tl-3xl rounded-br-lg shadow-xl hidden md:block z-10">
               <p className="text-[#D4C3A3] font-serif text-4xl font-bold">5+</p>
               <p className="text-white text-sm font-sans">Tahun Pengalaman</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="w-full md:w-1/2"
          >
            <h4 className="text-[#1A3C34] font-bold uppercase tracking-widest text-sm mb-2">Tentang Layung Coffee</h4>
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-gray-900 mb-6">Dedikasi dalam <br/> Setiap Seduhan</h2>
            <div className="w-20 h-1 bg-[#1A3C34] mb-8"></div>
            <p className="text-gray-600 leading-relaxed mb-6">
              Layung Coffee adalah coffee shop yang berdedikasi menghadirkan pengalaman kopi terbaik. Kami percaya bahwa kopi yang nikmat dimulai dari hulu.
            </p>
            <p className="text-gray-600 leading-relaxed mb-8">
              Dari pemilihan biji hijau (green beans) terbaik dari petani lokal, hingga proses roasting yang teliti menggunakan mesin modern kami sendiri.
            </p>
            <a href="#roastery" className="group inline-flex items-center gap-2 text-[#1A3C34] font-bold hover:text-[#D4C3A3] transition-colors">
              Intip Proses Roasting Kami <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};