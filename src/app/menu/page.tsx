import type { Metadata } from "next";
import { FullMenuClient } from "@/components/menu/FullMenuClient";

export const metadata: Metadata = {
  title: "Daftar Menu Lengkap | Layung Coffee Roastery",
  description:
    "Jelajahi seluruh menu Layung Coffee Roastery di Arcamanik, Bandung: Signature Drink, Espresso Based, Manual Brew, Non-Coffee, Pastry & Food, serta Coffee Beans.",
};

export default function FullMenuPage() {
  return <FullMenuClient />;
}
