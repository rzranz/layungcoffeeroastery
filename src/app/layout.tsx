import type { Metadata } from "next";
import {
  Fraunces,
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

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-fraunces",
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
      className={`scroll-smooth ${plusJakarta.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F5F2EB] text-[#1E2822] font-sans antialiased selection:bg-[#A86420] selection:text-white">
        {children}
      </body>
    </html>
  );
}
