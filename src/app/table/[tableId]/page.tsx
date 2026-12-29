import Link from "next/link";
import type { Metadata } from "next";
import { AlertCircle, ArrowLeft, Coffee } from "lucide-react";
import MobileQrAppClient from "@/components/order/MobileQrAppClient";

function normalizeTableId(raw: string): string | null {
  const cleaned = raw.trim().toUpperCase();
  const match = cleaned.match(/^T?(\d{1,2})$/);
  if (!match) return null;
  const num = Number.parseInt(match[1], 10);
  if (!Number.isFinite(num) || num < 1 || num > 12) return null;
  return `T${String(num).padStart(2, "0")}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tableId: string }>;
}): Promise<Metadata> {
  const { tableId } = await params;
  const normalized = normalizeTableId(tableId);
  return {
    title: normalized
      ? `Meja ${normalized} | Layung Coffee Roastery`
      : "Meja Tidak Ditemukan | Layung Coffee Roastery",
  };
}

export default async function TableOrderPage({
  params,
}: {
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = await params;
  const normalized = normalizeTableId(tableId);

  if (!normalized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F2EB] px-4">
        <div className="w-full max-w-md rounded-3xl border border-[#DFD9CC] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#1E2822] uppercase">
            Meja Tidak Valid
          </h1>
          <p className="mt-2 text-sm text-[#556058]">
            Nomor meja <span className="font-mono font-semibold">{tableId}</span>{" "}
            tidak tersedia. Layung Coffee melayani meja T01 hingga T12.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/order"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A86420] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8C5117]"
            >
              <Coffee className="h-4 w-4" />
              <span>Pilih Meja di /order</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-5 py-2.5 text-sm font-semibold text-[#1E2822] hover:border-[#1E2822]/30"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Ke Beranda</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <MobileQrAppClient tableId={normalized} />;
}
