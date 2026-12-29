'use client';

import { motion } from 'framer-motion';
import { ROASTERY_FEATURES } from '@/constants';
import Image from 'next/image';

export const RoasterySection = () => {
  return (
    <section id="roastery" className="py-24 bg-[#1A3C34] text-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
        
        <div className="container mx-auto px-6 relative z-10">
            <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="w-full md:w-1/2">
                    <h4 className="text-[#D4C3A3] font-bold uppercase tracking-widest text-sm mb-2">Our Roastery</h4>
                    <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">Kualitas Kontrol <br/> Tanpa Kompromi</h2>
                    <p className="text-gray-300 leading-relaxed mb-8">
                        Di Layung Coffee, kami bangga memiliki roastery sendiri dengan peralatan modern. Setiap batch beans di-roast dengan penuh perhatian.
                    </p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {ROASTERY_FEATURES.map((feature, idx) => (
                            <div key={idx} className="flex gap-3">
                                <div className="mt-1 text-[#D4C3A3]">
                                    <div className="w-5 h-5 rounded-full border border-[#D4C3A3] flex items-center justify-center text-[10px]">✓</div>
                                </div>
                                <div>
                                    <h5 className="font-bold text-white text-sm">{feature.title}</h5>
                                    <p className="text-gray-400 text-xs mt-1">{feature.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="w-full md:w-1/2 grid grid-cols-2 gap-4">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="rounded-lg overflow-hidden h-64 mt-8 bg-gray-700 relative"
                    >
                        <Image 
                            src="https://images.unsplash.com/photo-1561531773-45a76c49742a?auto=format&fit=crop&q=80&w=600" 
                            alt="Roasting Machine" 
                            fill
                            className="object-cover"
                        />
                    </motion.div>
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="rounded-lg overflow-hidden h-64 bg-gray-700 relative"
                    >
                        <Image 
                            src="https://images.unsplash.com/photo-1515545233261-12c8230538a7?auto=format&fit=crop&q=80&w=600" 
                            alt="Green Beans" 
                            fill
                            className="object-cover"
                        />
                    </motion.div>
                </div>
            </div>
        </div>
    </section>
  );
};