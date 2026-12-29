import { Product, Category } from "@/types";

export const CATEGORIES: Category[] = ["All", "Coffee Beans", "Signature Drink", "Manual Brew", "Espresso Based"];

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Beans Manglayang",
    category: "Coffee Beans",
    description: "Biji kopi premium dari lereng Gunung Manglayang. Notes fruity & brown sugar.",
    price: "IDR 85.000",
    image: "https://images.unsplash.com/photo-1585802525624-b15392ba3a21?auto=format&fit=crop&q=80&w=800",
    tag: "Best Seller"
  },
  {
    id: 2,
    name: "Kopi Susu Layung",
    category: "Signature Drink",
    description: "Espresso house blend, susu segar, gula aren organik. Creamy & bold.",
    price: "IDR 25.000",
    image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=800",
    tag: "Must Try"
  },
  // ... Masukkan sisa data produk lu di sini
];

export const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'Tentang Kami' },
  { href: '#products', label: 'Produk' },
  { href: '#roastery', label: 'Roastery' },
  { href: '#location', label: 'Lokasi' },
];

export const ROASTERY_FEATURES = [
  { title: "Modern Equipment", desc: "Mesin roasting kapasitas artisan untuk presisi suhu." },
  { title: "Small Batch", desc: "Menjaga kesegaran biji kopi di setiap kemasan." },
  { title: "Strict QC", desc: "Cupping test dilakukan di setiap batch produksi." },
  { title: "Origin Profiling", desc: "Setiap origin diperlakukan dengan profil unik." }
];