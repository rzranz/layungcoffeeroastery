import { Suspense } from "react";
import type { Metadata } from "next";
import OrderPageContent from "./OrderPageContent";

export const metadata: Metadata = {
  title: "Pesan dari Meja | Layung Coffee Roastery",
  description:
    "Pesan kopi signature, manual brew, dan pastry Layung Coffee langsung dari meja Anda.",
};

export default function OrderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F2EB] text-sm font-medium text-[#556058]">
          Memuat halaman pemesanan...
        </div>
      }
    >
      <OrderPageContent />
    </Suspense>
  );
}
