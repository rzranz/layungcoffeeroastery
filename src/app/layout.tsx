import type { Metadata } from "next";
import {
  Barlow_Condensed,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Layung Coffee Roastery | Specialty Coffee & Roastery Bandung",
  description:
    "Specialty coffee roastery dan ruang nongkrong nyaman di Jl. Golf Raya No. A3, Arcamanik, Bandung. Pesan langsung dari meja atau reservasi acara bersama Layung Coffee.",
  icons: {
    icon: "/images/layung-logo.jpg",
    shortcut: "/images/layung-logo.jpg",
    apple: "/images/layung-logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`scroll-smooth ${plusJakarta.variable} ${barlowCondensed.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F7F5F2] text-[#161514] font-sans antialiased selection:bg-[#D95B26] selection:text-white">
        {children}
      </body>
    </html>
  );
}
