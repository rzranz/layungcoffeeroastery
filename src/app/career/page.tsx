import type { Metadata } from "next";
import CareerPageClient from "@/components/career/CareerPageClient";

export const metadata: Metadata = {
  title: "Karir | Layung Coffee Roastery",
  description:
    "Bergabung bersama tim bar, kitchen, dan operasional Layung Coffee Roastery di Arcamanik, Bandung. Cek lowongan terbuka dan kirim lamaran langsung.",
};

export default function CareerPage() {
  return <CareerPageClient />;
}
