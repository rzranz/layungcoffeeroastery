'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { LayungLogo } from '@/components/ui/Logo';
import { NAV_LINKS } from '@/constants';
import { cn } from '@/lib/utils';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 inset-x-0 z-50 transition-all duration-300",
      isScrolled ? "bg-white shadow-md py-3" : "bg-transparent py-6"
    )}>
      <div className="container mx-auto px-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
           <LayungLogo className="w-10 h-10" color={isScrolled ? '#1A3C34' : 'white'} />
           <h1 className={cn("font-serif text-2xl font-bold tracking-wide", isScrolled ? "text-[#1A3C34]" : "text-white")}>
             Layung<span className="font-normal">Coffee</span>
           </h1>
        </div>

        {/* Desktop Links */}
        <div className={cn("hidden md:flex gap-8 font-sans text-sm font-medium tracking-wide", isScrolled ? "text-gray-600" : "text-gray-200")}>
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-[#1A3C34] transition-colors">
              {link.label}
            </Link>
          ))}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen 
            ? <X size={28} className={isScrolled ? 'text-gray-800' : 'text-white'} /> 
            : <Menu size={28} className={isScrolled ? 'text-gray-800' : 'text-white'} />
          }
        </button>
      </div>
      
      {/* Mobile Menu logic here (sama kayak sebelumnya, sesuaikan styling) */}
    </nav>
  );
};