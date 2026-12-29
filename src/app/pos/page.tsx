import type { Metadata } from "next";
import PosWorkspace from "@/components/pos/PosWorkspace";

export const metadata: Metadata = {
  title: "Layung POS | Kasir, Barista KDS & Manajemen Meja",
  description:
    "Sistem Point of Sale terintegrasi untuk kasir, antrean barista KDS, manajemen 12 meja, dan laporan shift Layung Coffee Roastery.",
};

export default function PosPage() {
  return <PosWorkspace />;
}
