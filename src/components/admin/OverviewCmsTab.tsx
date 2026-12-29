"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  CalendarClock,
  Coffee,
  ExternalLink,
  LayoutGrid,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { MENU_CATEGORIES } from "@/constants/menu";
import { formatDateTime, formatIDR } from "@/lib/format";
import type {
  EventBooking,
  MenuItem,
  ShiftAnalytics,
  TableWithOrders,
} from "@/types";

export type AdminTabId = "overview" | "menu" | "events" | "store";

interface OverviewCmsTabProps {
  menuItems: MenuItem[];
  bookings: EventBooking[];
  tables: TableWithOrders[];
  analytics: ShiftAnalytics | null;
  loading: boolean;
  onNavigateTab: (tab: AdminTabId) => void;
}

const STATUS_BADGE: Record<
  EventBooking["status"],
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  confirmed: {
    label: "Confirmed",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  completed: {
    label: "Completed",
    className: "border-stone-200 bg-stone-100 text-stone-700",
  },
  declined: {
    label: "Declined",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

export default function OverviewCmsTab({
  menuItems,
  bookings,
  tables,
  analytics,
  loading,
  onNavigateTab,
}: OverviewCmsTabProps) {
  const activeMenuCount = menuItems.filter((item) => item.available).length;
  const outOfStockCount = menuItems.length - activeMenuCount;

  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const occupiedTables = tables.filter((t) => t.status !== "available").length;
  const billingTables = tables.filter((t) => t.status === "billing").length;
  const totalTables = tables.length || analytics?.totalTables || 12;

  const recentBookings = bookings.slice(0, 4);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-32 animate-pulse rounded-2xl border border-[#DFD9CC] bg-white p-5"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl border border-[#DFD9CC] bg-white p-5"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <section aria-label="Ringkasan KPI Operasional">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#DFD9CC] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#556058] uppercase">
                Menu Aktif / Total
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A86420]/10 text-[#A86420]">
                <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-[#1E2822]">
              {activeMenuCount} / {menuItems.length}
            </p>
            <p className="mt-1 text-xs text-[#556058]">
              {outOfStockCount > 0
                ? `${outOfStockCount} item sedang habis`
                : "Seluruh item tersedia untuk dipesan"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#DFD9CC] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#556058] uppercase">
                Pengajuan Event Pending
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700">
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-[#1E2822]">
              {pendingBookings.length}
            </p>
            <p className="mt-1 text-xs text-[#556058]">
              Dari {bookings.length} total pengajuan event
            </p>
          </div>

          <div className="rounded-2xl border border-[#DFD9CC] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#556058] uppercase">
                Omzet Shift Lunas
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <Banknote className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-[#1E2822]">
              {formatIDR(analytics?.totalRevenue ?? 0)}
            </p>
            <p className="mt-1 text-xs text-[#556058]">
              {analytics?.paidOrders ?? 0} pesanan lunas ·{" "}
              {analytics?.unpaidOrders ?? 0} belum bayar
            </p>
          </div>

          <div className="rounded-2xl border border-[#DFD9CC] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#556058] uppercase">
                Meja Terisi
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E2822]/10 text-[#1E2822]">
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-[#1E2822]">
              {occupiedTables} / {totalTables}
            </p>
            <p className="mt-1 text-xs text-[#556058]">
              {billingTables > 0
                ? `${billingTables} meja menunggu pembayaran`
                : "Tidak ada meja dalam antrean tagihan"}
            </p>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-label="Aksi Cepat CMS">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-bold tracking-wide text-[#1E2822] uppercase">
            Aksi Cepat
          </h2>
          {analytics?.generatedAt && (
            <p className="text-xs text-[#556058]">
              Sinkron terakhir: {formatDateTime(analytics.generatedAt)}
            </p>
          )}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigateTab("menu")}
            className="group flex flex-col justify-between rounded-2xl border border-[#DFD9CC] bg-white p-5 text-left transition hover:border-[#A86420] hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A86420]/10 text-[#A86420]">
                <Coffee className="h-5 w-5" aria-hidden="true" />
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-[#556058] transition group-hover:text-[#A86420]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold text-[#1E2822]">
                Kelola Katalog Menu
              </p>
              <p className="mt-1 text-xs text-[#556058]">
                Tambah, ubah harga, atau atur status tersedia menu secara langsung.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab("events")}
            className="group flex flex-col justify-between rounded-2xl border border-[#DFD9CC] bg-white p-5 text-left transition hover:border-[#A86420] hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-[#556058] transition group-hover:text-[#A86420]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold text-[#1E2822]">
                Tinjau Pengajuan Event
              </p>
              <p className="mt-1 text-xs text-[#556058]">
                Konfirmasi jadwal gathering, meeting, atau reservasi venue Layung.
              </p>
            </div>
          </button>

          <Link
            href="/pos"
            className="group flex flex-col justify-between rounded-2xl border border-[#DFD9CC] bg-white p-5 text-left transition hover:border-[#A86420] hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1E2822] text-white">
                <Store className="h-5 w-5" aria-hidden="true" />
              </span>
              <ExternalLink
                className="h-4 w-4 text-[#556058] transition group-hover:text-[#A86420]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold text-[#1E2822]">Buka POS Kasir</p>
              <p className="mt-1 text-xs text-[#556058]">
                Kelola antrean barista KDS, pembayaran meja, dan cetak struk.
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="group flex flex-col justify-between rounded-2xl border border-[#DFD9CC] bg-white p-5 text-left transition hover:border-[#A86420] hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <ExternalLink className="h-5 w-5" aria-hidden="true" />
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-[#556058] transition group-hover:text-[#A86420]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold text-[#1E2822]">
                Lihat Website Publik
              </p>
              <p className="mt-1 text-xs text-[#556058]">
                Pratinjau perubahan menu, spotlight, dan jam operasional toko.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Bottom Split: Recent Events + Menu Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#DFD9CC] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#1E2822]">
                Pengajuan Event Terbaru
              </h3>
              <p className="text-xs text-[#556058]">
                Permintaan reservasi ruang dan katering terbaru dari halaman Event.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("events")}
              className="rounded-xl border border-[#DFD9CC] px-3 py-1.5 text-xs font-semibold text-[#1E2822] transition hover:border-[#A86420] hover:text-[#A86420]"
            >
              Lihat Semua
            </button>
          </div>

          {recentBookings.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#DFD9CC] bg-[#F5F2EB]/60 px-4 py-8 text-center">
              <p className="text-sm font-semibold text-[#1E2822]">
                Belum ada pengajuan event
              </p>
              <p className="mt-1 text-xs text-[#556058]">
                Pengajuan dari formulir publik akan langsung muncul di sini.
              </p>
              <Link
                href="/events"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#1E2822] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#A86420]"
              >
                <span>Buka Halaman Event</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#DFD9CC]">
              {recentBookings.map((booking) => {
                const badge = STATUS_BADGE[booking.status];
                return (
                  <li
                    key={booking.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#A86420]">
                          #{booking.bookingCode}
                        </span>
                        <p className="truncate text-sm font-semibold text-[#1E2822]">
                          {booking.organizationName}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-[#556058]">
                        {booking.eventType} · {booking.eventDate} ({booking.startTime}) ·{" "}
                        {booking.guestCount} tamu
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#DFD9CC] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#1E2822]">
                Ketersediaan per Kategori
              </h3>
              <p className="text-xs text-[#556058]">
                Distribusi menu aktif yang tampil di katalog dan POS.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("menu")}
              className="rounded-xl border border-[#DFD9CC] px-3 py-1.5 text-xs font-semibold text-[#1E2822] transition hover:border-[#A86420] hover:text-[#A86420]"
            >
              Atur Menu
            </button>
          </div>

          <ul className="mt-4 space-y-3">
            {MENU_CATEGORIES.map((category) => {
              const catItems = menuItems.filter((m) => m.category === category);
              const catAvailable = catItems.filter((m) => m.available).length;
              const ratio =
                catItems.length > 0
                  ? Math.round((catAvailable / catItems.length) * 100)
                  : 0;
              return (
                <li key={category}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E2822]">
                      {category}
                    </span>
                    <span className="font-mono text-[#556058]">
                      {catAvailable}/{catItems.length} aktif
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F5F2EB]">
                    <div
                      className="h-full rounded-full bg-[#A86420] transition-all"
                      style={{ width: `${ratio}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
