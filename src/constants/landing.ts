export const STORE_INFO = {
  brandName: "LAYUNG COFFEE",
  brandFullName: "Layung Coffee Roastery",
  logoUrl: "/images/layung-logo.jpg",
  established: "BANDUNG TIMUR",
  district: "JL. GOLF RAYA NO. A3, ARCAMANIK",
  address:
    "Jl. Golf Raya No. A3, Cisaranten Bina Harapan, Kec. Arcamanik, Kota Bandung, Jawa Barat 40294",
  hours: "Setiap Hari, 07.00 - 22.00 WIB",
  hoursShort: "07.00 - 22.00 WIB",
  whatsappDisplay: "WhatsApp RSVP Layung",
  whatsappUrl: "https://wa.me/message/KJE6KJWNCZP4G1",
  linktreeDisplay: "linktr.ee/layungcoffee",
  linktreeUrl: "https://linktr.ee/layungcoffee",
  instagramHandle: "@layungcoffeeroastery",
  instagramUrl: "https://www.instagram.com/layungcoffeeroastery/",
  mapsUrl: "https://goo.gl/maps/vs4pApXZXKZrtj6R6",
  mapsEmbedUrl:
    "https://www.google.com/maps?q=Jl.+Golf+Raya+No.+A3+Cisaranten+Bina+Harapan+Arcamanik+Bandung&output=embed",
};

export const LANDING_NAV_LINKS = [
  { href: "/#suasana", label: "Suasana" },
  { href: "/menu", label: "Menu" },
  { href: "/events", label: "Event" },
  { href: "/career", label: "Karir" },
  { href: "/#lokasi", label: "Lokasi" },
] as const;

export const ABOUT_HIGHLIGHTS = [
  {
    label: "Ruang & Kapasitas",
    value: "12 Meja Nyaman",
    detail:
      "Pilihan area Indoor AC untuk WFC, Bar Seduh Roastery, dan Outdoor teduh di kawasan Arcamanik.",
  },
  {
    label: "Kopi & Kuliner",
    value: "Roastery & Kitchen",
    detail:
      "Kopi sangrai sendiri, Tiramisu & Matchamisu, hingga main course favorit dan pizza sharing 29 cm.",
  },
  {
    label: "Jam Buka",
    value: "07.00 - 22.00 WIB",
    detail:
      "Buka sejak pukul 7 pagi untuk pelari pagi Arcamanik sampai waktu nongkrong malam setiap hari.",
  },
  {
    label: "Harga Menu",
    value: "Mulai Rp 18 Ribuan",
    detail:
      "Croissant hangat, Kopi Susu Layung, sampai biji kopi roastery kemasan 200gr bisa dipesan dari meja.",
  },
] as const;

export interface AmbienceSpace {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  capacity: string;
  description: string;
  image: string;
}

export const AMBIENCE_SPACES: AmbienceSpace[] = [
  {
    id: "lt1-indoor",
    number: "01",
    title: "Area Lt. 1 Indoor AC",
    subtitle: "Meja Indoor T01 - T06",
    capacity: "Indoor Ber-AC",
    description:
      "Ruangan utama lantai 1 dengan interior kayu hangat, pencahayaan nyaman, colokan listrik, dan Wi-Fi kencang untuk WFC atau meeting santai.",
    image: "/images/layung/lt1-indoor-1.jpg",
  },
  {
    id: "lt1-sofa",
    number: "02",
    title: "Lt. 1 Indoor Sofa",
    subtitle: "Lounge & Bar Seduh",
    capacity: "Area Santai",
    description:
      "Sudut sofa cozy dengan nuansa homey untuk obrolan panjang, menikmati Kopi Susu Layung, Tiramisu, dan menu makan siang favorit.",
    image: "/images/layung/lt1-indoor-sofa.jpg",
  },
  {
    id: "lt1-semi-outdoor",
    number: "03",
    title: "Lt. 1 Semi Outdoor",
    subtitle: "Meja Bar & Teras",
    capacity: "Semi Outdoor",
    description:
      "Area semi-terbuka teduh di Jl. Golf Raya Arcamanik yang populer jadi titik kumpul pelari pagi dan komunitas Bandung Timur.",
    image: "/images/layung/lt1-semi-outdoor.jpg",
  },
  {
    id: "lt2-outdoor",
    number: "04",
    title: "Lt. 2 Outdoor & Rooftop",
    subtitle: "Meja Outdoor T10 - T12",
    capacity: "Lantai 2 Luas",
    description:
      "Area terbuka dan semi-outdoor di lantai 2 yang lega untuk nongkrong sore, acara komunitas, private gathering, hingga nobar akhir pekan.",
    image: "/images/layung/lt2-outdoor-1.jpg",
  },
];

export const SIGNATURE_SPOTLIGHT = {
  id: "menu-kopi-susu-layung",
  kicker: "MENU PALING LARIS // SIGNATURE #1",
  title: "KOPI SUSU LAYUNG",
  price: 29000,
  description:
    "Menu favorit pengunjung Layung Coffee Roastery di Arcamanik. Perpaduan espresso house blend hasil sangrai sendiri dengan susu segar creamy dan gula aren yang pas di lidah.",
  notes: ["House Blend Roastery", "Susu Segar Creamy", "Gula Aren Seimbang", "Hot / Iced"],
  image:
    "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=1000",
};

export const LOCATION_AMENITIES = [
  "Wi-Fi Kencang",
  "Ruang AC Cozy",
  "Colokan Tiap Meja",
  "Area Outdoor",
  "Parkir Luas",
  "Buka Jam 07.00 Pagi",
] as const;

export interface LayungEvent {
  id: string;
  tag: string;
  schedule: string;
  title: string;
  summary: string;
  image: string;
}

export const LAYUNG_EVENTS: LayungEvent[] = [
  {
    id: "morning-run-arcamanik",
    tag: "KOMUNITAS PAGI",
    schedule: "Akhir Pekan, 07.00 WIB",
    title: "Morning Run & Coffee Arcamanik",
    summary:
      "Titik kumpul favorit para pelari pagi Bandung Timur setelah olahraga di sekitar Sport Jabar Arcamanik. Langsung lanjut Kopi Susu Layung dan sarapan hangat.",
    image: "/images/layung/lt1-outdoor.jpg",
  },
  {
    id: "nobar-layung",
    tag: "WATCH PARTY",
    schedule: "Jadwal Pertandingan",
    title: "Nobar Seru & Pizza Sharing",
    summary:
      "Nonton bareng pertandingan seru bersama komunitas di area outdoor lantai 2 Layung sambil berbagi Pizza Creamy Mushroom dan camilan hangat.",
    image: "/images/layung/lt2-outdoor-2.jpg",
  },
  {
    id: "public-cupping",
    tag: "ROASTERY SESSION",
    schedule: "Sabtu, 10.00 WIB",
    title: "Cupping Beans Roastery Layung",
    summary:
      "Cicipi karakter filter roast USA Mountain Palasari, Pop Harmoni, dan The Blend Edition langsung bersama tim roaster kami di lantai 1.",
    image: "/images/layung/lt1-indoor-2.jpg",
  },
  {
    id: "private-event-wedding",
    tag: "EVENT & GATHERING",
    schedule: "Reservasi Harian",
    title: "Intimate Gathering & Private Event",
    summary:
      "Area semi-outdoor lantai 2 tersedia untuk reservasi ulang tahun, arisan, rapat komunitas, hingga intimate wedding dengan paket khusus Layung.",
    image: "/images/layung/lt2-semi-outdoor.jpg",
  },
];

export const CONTACT_ROWS = [
  {
    label: "RSVP & WhatsApp",
    value: STORE_INFO.whatsappDisplay,
    actionLabel: "Chat WhatsApp",
    href: STORE_INFO.whatsappUrl,
    external: true,
  },
  {
    label: "Instagram",
    value: STORE_INFO.instagramHandle,
    actionLabel: "Buka Instagram",
    href: STORE_INFO.instagramUrl,
    external: true,
  },
  {
    label: "Alamat",
    value: STORE_INFO.address,
    actionLabel: "Buka Maps",
    href: STORE_INFO.mapsUrl,
    external: true,
  },
  {
    label: "Jam Operasional",
    value: STORE_INFO.hours,
    actionLabel: "Lihat Menu",
    href: "/menu",
    external: false,
  },
] as const;
