import type { Metadata } from "next";
import AdminWorkspace from "@/components/admin/AdminWorkspace";

export const metadata: Metadata = {
  title: "Layung CMS Admin | Manajemen Menu, Event & Toko",
  description:
    "Panel administrasi Layung Coffee Roastery untuk mengelola menu, pengajuan event, dan konten toko secara terpusat.",
};

export default function AdminPage() {
  return <AdminWorkspace />;
}
