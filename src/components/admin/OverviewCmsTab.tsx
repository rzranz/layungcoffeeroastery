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
              className="h-32 animate-pulse rounded-2xl border border-[#E6E1DA] bg-white p-5"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-2xl border border-[#E6E1DA] bg-white p-5"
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
          <div className="rounded-2xl border border-[#E6E1DA] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#6B655F] uppercase">
                Menu Aktif / Total
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D95B26]/10 text-[#D95B26]">
                <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-[#161514]">
              {activeMenuCount} / {menuItems.length}
            </p>
            <p className="mt-1 text-xs text-[#6B655F]">
              {outOfStockCount > 0
                ? `${outOfStockCount} item sedang habis`
                : "Seluruh item tersedia untuk dipesan"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E6E1DA] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#6B655F] uppercase">
                Pengajuan Event Pending
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700">
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-[#161514]">
              {pendingBookings.length}
            </p>
            <p className="mt-1 text-xs text-[#6B655F]">
              Dari {bookings.length} total pengajuan event
            </p>
          </div>

          <div className="rounded-2xl border border-[#E6E1DA] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#6B655F] uppercase">
                Omzet Shift Lunas
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <Banknote className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-[#161514]">
              {formatIDR(analytics?.totalRevenue ?? 0)}
            </p>
            <p className="mt-1 text-xs text-[#6B655F]">
              {analytics?.paidOrders ?? 0} pesanan lunas ·{" "}
              {analytics?.unpaidOrders ?? 0} belum bayar
            </p>
          </div>

          <div className="rounded-2xl border border-[#E6E1DA] bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#6B655F] uppercase">
                Meja Terisi
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#161514]/10 text-[#161514]">
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-[#161514]">
              {occupiedTables} / {totalTables}
            </p>
            <p className="mt-1 text-xs text-[#6B655F]">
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
          <h2 className="font-display text-base font-bold tracking-wide text-[#161514] uppercase">
            Aksi Cepat
          </h2>
          {analytics?.generatedAt && (
            <p className="text-xs text-[#6B655F]">
              Sinkron terakhir: {formatDateTime(analytics.generatedAt)}
            </p>
          )}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigateTab("menu")}
            className="group flex flex-col justify-between rounded-2xl border border-[#E6E1DA] bg-white p-5 text-left transition hover:border-[#D95B26] hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D95B26]/10 text-[#D95B26]">
                <Coffee className="h-5 w-5" aria-hidden="true" />
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-[#6B655F] transition group-hover:text-[#D95B26]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold text-[#161514]">
                Kelola Katalog Menu
              </p>
              <p className="mt-1 text-xs text-[#6B655F]">
                Tambah, ubah harga, atau atur status tersedia menu secara langsung.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab("events")}
            className="group flex flex-col justify-between rounded-2xl border border-[#E6E1DA] bg-white p-5 text-left transition hover:border-[#D95B26] hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700">
                <CalendarClock className="h-5 w-5" aria-hidden="true" />
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-[#6B655F] transition group-hover:text-[#D95B26]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold text-[#161514]">
                Tinjau Pengajuan Event
              </p>
              <p className="mt-1 text-xs text-[#6B655F]">
                Konfirmasi jadwal gathering, meeting, atau reservasi venue Layung.
              </p>
            </div>
          </button>

          <Link
            href="/pos"
            className="group flex flex-col justify-between rounded-2xl border border-[#E6E1DA] bg-white p-5 text-left transition hover:border-[#D95B26] hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#161514] text-white">
                <Store className="h-5 w-5" aria-hidden="true" />
              </span>
              <ExternalLink
                className="h-4 w-4 text-[#6B655F] transition group-hover:text-[#D95B26]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold text-[#161514]">Buka POS Kasir</p>
              <p className="mt-1 text-xs text-[#6B655F]">
                Kelola antrean barista KDS, pembayaran meja, dan cetak struk.
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="group flex flex-col justify-between rounded-2xl border border-[#E6E1DA] bg-white p-5 text-left transition hover:border-[#D95B26] hover:shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700">
                <ExternalLink className="h-5 w-5" aria-hidden="true" />
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-[#6B655F] transition group-hover:text-[#D95B26]"
                aria-hidden="true"
              />
            </div>
            <div className="mt-4">
              <p className="text-sm font-bold text-[#161514]">
                Lihat Website Publik
              </p>
              <p className="mt-1 text-xs text-[#6B655F]">
                Pratinjau perubahan menu, spotlight, dan jam operasional toko.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Bottom Split: Recent Events + Menu Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#E6E1DA] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#161514]">
                Pengajuan Event Terbaru
              </h3>
              <p className="text-xs text-[#6B655F]">
                Permintaan reservasi ruang dan katering terbaru dari halaman Event.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("events")}
              className="rounded-xl border border-[#E6E1DA] px-3 py-1.5 text-xs font-semibold text-[#161514] transition hover:border-[#D95B26] hover:text-[#D95B26]"
            >
              Lihat Semua
            </button>
          </div>

          {recentBookings.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#E6E1DA] bg-[#F7F5F2]/60 px-4 py-8 text-center">
              <p className="text-sm font-semibold text-[#161514]">
                Belum ada pengajuan event
              </p>
              <p className="mt-1 text-xs text-[#6B655F]">
                Pengajuan dari formulir publik akan langsung muncul di sini.
              </p>
              <Link
                href="/events"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#161514] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#D95B26]"
              >
                <span>Buka Halaman Event</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#E6E1DA]">
              {recentBookings.map((booking) => {
                const badge = STATUS_BADGE[booking.status];
                return (
                  <li
                    key={booking.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#D95B26]">
                          #{booking.bookingCode}
                        </span>
                        <p className="truncate text-sm font-semibold text-[#161514]">
                          {booking.organizationName}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-[#6B655F]">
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

        <section className="rounded-2xl border border-[#E6E1DA] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#161514]">
                Ketersediaan per Kategori
              </h3>
              <p className="text-xs text-[#6B655F]">
                Distribusi menu aktif yang tampil di katalog dan POS.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("menu")}
              className="rounded-xl border border-[#E6E1DA] px-3 py-1.5 text-xs font-semibold text-[#161514] transition hover:border-[#D95B26] hover:text-[#D95B26]"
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
                    <span className="font-semibold text-[#161514]">
                      {category}
                    </span>
                    <span className="font-mono text-[#6B655F]">
                      {catAvailable}/{catItems.length} aktif
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F7F5F2]">
                    <div
                      className="h-full rounded-full bg-[#D95B26] transition-all"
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
