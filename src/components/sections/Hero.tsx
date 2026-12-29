'use client';

import { motion } from 'framer-motion';
import { LayungLogo } from '@/components/ui/Logo';
import Image from 'next/image';

export const Hero = () => {
  return (
    <section id="home" className="relative h-screen w-full overflow-hidden flex items-center justify-center">
      {/* Background with Next Image for Optimization */}
      <div className="absolute inset-0 z-0 bg-[#1A3C34]">
        <Image 
          src="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80&w=2000" 
          alt="Layung Coffee Interior" 
          fill
          priority
          className="object-cover opacity-60 mix-blend-multiply"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A3C34] via-transparent to-transparent opacity-90"></div>
      </div>

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-16">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.2 }}
           className="mb-6 flex justify-center"
        >
            <LayungLogo className="w-24 h-24 md:w-32 md:h-32 opacity-90" color="white" />
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="font-serif text-6xl md:text-8xl font-bold text-white mb-6 leading-tight"
        >
          Layung Coffee
        </motion.h1>
        
        {/* Tambahkan button CTA disini */}
      </div>
    </section>
  );
};