'use client';

import { Instagram } from 'lucide-react';
import { LayungLogo } from '@/components/ui/Logo';

export const Footer = () => {
  return (
    <footer className="bg-[#1A3C34] text-white pt-16 pb-8 border-t border-white/10">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="md:col-span-1">
             <div className="flex items-center gap-2 mb-6">
               <LayungLogo className="w-8 h-8" color="white" />
               <h2 className="font-serif text-xl font-bold">LayungCoffee</h2>
             </div>
             <p className="text-gray-400 text-sm leading-relaxed">
               Menghadirkan kopi premium dari hati Bandung. Roastery lokal dengan standar kualitas global.
             </p>
          </div>
          
          <div>
            <h3 className="font-bold mb-6">Navigasi</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li><a href="#home" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-white transition-colors">Tentang Kami</a></li>
              <li><a href="#products" className="hover:text-white transition-colors">Produk</a></li>
              <li><a href="#roastery" className="hover:text-white transition-colors">Roastery</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-6">Social Media</h3>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-[#1A3C34] transition-all">
                <Instagram size={20} />
              </a>
            </div>
          </div>

          <div>
             <h3 className="font-bold mb-6">Newsletter</h3>
             <p className="text-gray-400 text-sm mb-4">Dapatkan info beans terbaru kami.</p>
             <div className="flex">
               <input type="email" placeholder="Email Anda" className="bg-white/5 border border-white/10 px-4 py-2 text-sm w-full focus:outline-none focus:border-white/30 rounded-l" />
               <button className="bg-white text-[#1A3C34] px-4 py-2 text-sm font-bold rounded-r hover:bg-gray-200">Kirim</button>
             </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Layung Coffee Roastery. All rights reserved.</p>
          <p>Designed with casual elegance.</p>
        </div>
      </div>
    </footer>
  );
};