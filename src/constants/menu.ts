import type { MenuCategory, MenuItem } from "@/types";

export const MENU_CATEGORIES: MenuCategory[] = [
  "Signature Drink",
  "Espresso Based",
  "Manual Brew",
  "Non-Coffee",
  "Pastry & Food",
  "Coffee Beans",
];

export const MENU_ITEMS: MenuItem[] = [
  // Signature Drink (4)
  {
    id: "menu-kopi-susu-layung",
    name: "Kopi Susu Layung",
    category: "Signature Drink",
    description:
      "Menu andalan Layung Coffee Roastery dengan espresso house blend, susu segar creamy, dan manis gula aren yang seimbang.",
    price: 29000,
    image:
      "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=900",
    tag: "Best Seller",
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-cinnamon-moonlight",
    name: "Cinnamon Moonlight",
    category: "Signature Drink",
    description:
      "Signature espresso Layung dengan sentuhan aroma kayu manis hangat dan tekstur susu lembut yang menenangkan.",
    price: 37000,
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&q=80&w=900",
    tag: "Signature",
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-orange-beloved",
    name: "Orange Beloved",
    category: "Signature Drink",
    description:
      "Perpaduan espresso segar Layung dengan karakter citrus jeruk cerah yang menyegarkan untuk siang hari di Bandung.",
    price: 38000,
    image:
      "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=900",
    tag: "Must Try",
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-rise-and-shine",
    name: "Rise and Shine",
    category: "Signature Drink",
    description:
      "Signature kopi pagi favorit pelari Arcamanik dengan rasa cerah, manis ringan, dan kick espresso yang rapi.",
    price: 39000,
    image:
      "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&q=80&w=900",
    tag: "Signature",
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },

  // Espresso Based (4)
  {
    id: "menu-americano",
    name: "Americano",
    category: "Espresso Based",
    description:
      "Double shot espresso dari The Blend Edition Layung dengan karakter bersih, cokelat halus, dan aftertaste nyaman.",
    price: 35000,
    image:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=900",
    tag: null,
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-cafe-latte",
    name: "Cafe Latte",
    category: "Espresso Based",
    description:
      "Espresso house blend Layung dipadu steamed milk lembut, cocok untuk menemani sesi WFC dari pagi hingga malam.",
    price: 35000,
    image:
      "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&q=80&w=900",
    tag: null,
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-cappuccino",
    name: "Cappuccino",
    category: "Espresso Based",
    description:
      "Espresso pekat dengan microfoam susu tebal dan manis alami, diseduh dari biji sangrai segar roastery sendiri.",
    price: 35000,
    image:
      "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&q=80&w=900",
    tag: "Best Seller",
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-mochachino",
    name: "Mochachino",
    category: "Espresso Based",
    description:
      "Kombinasi espresso house blend, cokelat kaya rasa, dan susu segar yang seimbang antara pahit kopi dan manis cokelat.",
    price: 37000,
    image:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=900",
    tag: null,
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },

  // Manual Brew (2)
  {
    id: "menu-v60-usa-mountain",
    name: "V60 USA Mountain Palasari",
    category: "Manual Brew",
    description:
      "Filter roast single origin Palasari proses fullwash. Tasting notes orange, vanilla, tea-like, dengan medium body.",
    price: 35000,
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=900",
    tag: "Must Try",
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-japanese-pop-harmoni",
    name: "Japanese Iced Pop Harmoni",
    category: "Manual Brew",
    description:
      "Seduhan pour over dingin langsung di atas es menggunakan filter roast Pop Harmoni yang aromatik dan menyegarkan.",
    price: 37000,
    image:
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&q=80&w=900",
    tag: "Signature",
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },

  // Non-Coffee (4)
  {
    id: "menu-charcoal-latte",
    name: "Charcoal Latte",
    category: "Non-Coffee",
    description:
      "Minuman susu creamy andalan Layung dengan activated charcoal halus yang lembut, gurih, dan bebas kafein.",
    price: 33000,
    image:
      "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&q=80&w=900",
    tag: "Best Seller",
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-matcha-latte",
    name: "Matcha Latte",
    category: "Non-Coffee",
    description:
      "Matcha lembut dengan aroma teh hijau khas yang dipadu susu segar creamy, tersedia hangat maupun dingin.",
    price: 33000,
    image:
      "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&q=80&w=900",
    tag: null,
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-choco-latte",
    name: "Choco Latte",
    category: "Non-Coffee",
    description:
      "Cokelat pekat racikan dapur Layung dengan susu segar yang halus, cocok untuk teman bersantai sore hari.",
    price: 33000,
    image:
      "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&q=80&w=900",
    tag: null,
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },
  {
    id: "menu-mojito-lychee",
    name: "Mojito Lychee Mocktail",
    category: "Non-Coffee",
    description:
      "Mocktail segar perpaduan soda dingin, buah leci manis, jeruk nipis, dan daun mint segar.",
    price: 37000,
    image:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=900",
    tag: "New",
    available: true,
    customizable: true,
    extraShotPrice: 6000,
  },

  // Pastry & Food (7)
  {
    id: "menu-tiramisu",
    name: "Layung Tiramisu",
    category: "Pastry & Food",
    description:
      "Dessert andalan Layung dengan lapisan krim mascarpone lembut dan aroma espresso house blend.",
    price: 32000,
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=900",
    tag: "Best Seller",
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
  {
    id: "menu-matchamisu",
    name: "Matchamisu",
    category: "Pastry & Food",
    description:
      "Kreasi tiramisu lembut dengan taburan matcha berkualitas, favorit pengunjung untuk teman kopi hitam.",
    price: 34000,
    image:
      "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=900",
    tag: "Must Try",
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
  {
    id: "menu-butter-croissant",
    name: "Butter Croissant",
    category: "Pastry & Food",
    description:
      "Croissant berlapis renyah dan wangi mentega, dipanggang hangat setiap pagi menemani kopi pertama.",
    price: 18000,
    image:
      "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=900",
    tag: null,
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
  {
    id: "menu-nasi-goreng-layung",
    name: "Nasi Goreng Layung",
    category: "Pastry & Food",
    description:
      "Nasi goreng dengan cita rasa smoky khas dapur Layung, disajikan lengkap dengan sate ayam dan acar segar.",
    price: 47000,
    image:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&q=80&w=900",
    tag: "Best Seller",
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
  {
    id: "menu-ayam-betutu",
    name: "Ayam Betutu Layung",
    category: "Pastry & Food",
    description:
      "Ayam bumbu betutu kaya rempah yang empuk, disajikan bersama plecing kangkung dan sambal matah segar.",
    price: 56000,
    image:
      "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&q=80&w=900",
    tag: "Signature",
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
  {
    id: "menu-iga-bakar-layung",
    name: "Iga Bakar Layung",
    category: "Pastry & Food",
    description:
      "Iga sapi bakar empuk dengan bumbu manis gurih khas Layung, pas untuk makan siang atau makan malam bersama.",
    price: 65000,
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=900",
    tag: "Must Try",
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
  {
    id: "menu-pizza-creamy-mushroom",
    name: "Pizza Creamy Mushroom (8 Slice)",
    category: "Pastry & Food",
    description:
      "Pizza sharing ukuran 29 cm dengan topping jamur creamy, keju leleh, dan sentuhan truffle oil aromatik.",
    price: 115000,
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=900",
    tag: "Must Try",
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },

  // Coffee Beans (4)
  {
    id: "menu-beans-usa-mountain-200g",
    name: "USA Mountain Palasari 200gr",
    category: "Coffee Beans",
    description:
      "Single origin Palasari Fullwash (Filter Roast). Tasting notes: Orange, Vanilla, Tea Like, Medium Body.",
    price: 95000,
    image:
      "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=900",
    tag: "Best Seller",
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
  {
    id: "menu-beans-blend-vol1-200g",
    name: "The Blend Edition Vol. 1 (200gr)",
    category: "Coffee Beans",
    description:
      "House blend signature Layung Coffee Roastery, tersedia untuk profil Espresso maupun Filter Roast.",
    price: 85000,
    image:
      "https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&q=80&w=900",
    tag: "Signature",
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
  {
    id: "menu-beans-robusta-the-rock-200g",
    name: "Robusta The Rock 200gr",
    category: "Coffee Beans",
    description:
      "100% Robusta Medium to Dark Espresso Roast. Tasting notes: Milk Chocolate, Sweet Caramel, Hint of Citrus.",
    price: 70000,
    image:
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&q=80&w=900",
    tag: null,
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
  {
    id: "menu-beans-pop-harmoni-200g",
    name: "Pop Harmoni Filter Roast 200gr",
    category: "Coffee Beans",
    description:
      "Biji kopi sangrai small batch profil filter roast dari Layung Coffee Roastery untuk seduhan manual brew harian.",
    price: 98000,
    image:
      "https://images.unsplash.com/photo-1509785307050-d89662807029?auto=format&fit=crop&q=80&w=900",
    tag: "Must Try",
    available: true,
    customizable: false,
    extraShotPrice: 0,
  },
];
