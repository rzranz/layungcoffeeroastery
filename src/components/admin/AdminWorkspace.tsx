"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  LayoutDashboard,
  RefreshCw,
  SlidersHorizontal,
  UtensilsCrossed,
} from "lucide-react";
import type {
  CmsStoreSettings,
  EventBooking,
  MenuItem,
  ShiftAnalytics,
  TableWithOrders,
} from "@/types";
import EventsCmsTab from "./EventsCmsTab";
import MenuCmsTab from "./MenuCmsTab";
import OverviewCmsTab, { type AdminTabId } from "./OverviewCmsTab";
import StoreCmsTab from "./StoreCmsTab";

const QUICK_LINKS = [
  { href: "/", label: "Website" },
  { href: "/menu", label: "Menu" },
  { href: "/events", label: "Event" },
  { href: "/order", label: "Order" },
  { href: "/pos", label: "POS Kasir" },
];

export default function AdminWorkspace() {
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [bookings, setBookings] = useState<EventBooking[]>([]);
  const [tables, setTables] = useState<TableWithOrders[]>([]);
  const [analytics, setAnalytics] = useState<ShiftAnalytics | null>(null);
  const [cmsSettings, setCmsSettings] = useState<CmsStoreSettings | null>(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAllData = useCallback(async (isInitial = false) => {
    if (!isInitial) setSyncing(true);
    try {
      const responses = await Promise.all([
        fetch("/api/menu", { cache: "no-store" }),
        fetch("/api/events", { cache: "no-store" }),
        fetch("/api/tables", { cache: "no-store" }),
        fetch("/api/analytics", { cache: "no-store" }),
        fetch("/api/cms", { cache: "no-store" }),
      ]);

      if (responses.some((res) => !res.ok)) {
        throw new Error("Gagal memuat sebagian data CMS Admin.");
      }

      const [menuJson, eventsJson, tablesJson, analyticsJson, cmsJson] =
        (await Promise.all(responses.map((res) => res.json()))) as [
          { items: MenuItem[] },
          { bookings: EventBooking[] },
          { tables: TableWithOrders[] },
          { analytics: ShiftAnalytics },
          { settings: CmsStoreSettings }
        ];

      setMenuItems(menuJson.items ?? []);
      setBookings(eventsJson.bookings ?? []);
      setTables(tablesJson.tables ?? []);
      setAnalytics(analyticsJson.analytics ?? null);
      setCmsSettings(cmsJson.settings ?? null);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyinkronkan data CMS."
      );
    } finally {
      setInitialLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void fetchAllData(true);
  }, [fetchAllData]);

  const pendingEventsCount = useMemo(
    () => bookings.filter((b) => b.status === "pending").length,
    [bookings]
  );

  const tabs: Array<{
    id: AdminTabId;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    highlightBadge?: boolean;
  }> = [
    { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
    {
      id: "menu",
      label: "Manajemen Menu",
      icon: UtensilsCrossed,
      badge: menuItems.length,
    },
    {
      id: "events",
      label: "Pengajuan Event",
      icon: CalendarClock,
      badge: pendingEventsCount,
      highlightBadge: pendingEventsCount > 0,
    },
    { id: "store", label: "Konten & Toko", icon: SlidersHorizontal },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F2] pb-12 text-[#161514]">
      {/* Sticky Editorial-Dark Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#161514] text-[#F7F5F2]">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="Kembali ke website Layung Coffee"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/15"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/layung-logo.jpg"
                  alt="Logo Layung Coffee Roastery"
                  width={36}
                  height={36}
                  className="h-9 w-9 rounded-full border border-white/15 object-cover"
                />
                <div>
                  <p className="font-display text-lg leading-none font-bold tracking-wide uppercase">
                    Layung CMS Admin
                  </p>
                  <p className="text-[11px] text-white/65">
                    Menu, Event & Konten Toko
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => void fetchAllData(false)}
                aria-label="Segarkan data CMS"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <nav
                aria-label="Tautan cepat halaman Layung"
                className="flex flex-wrap items-center gap-1.5"
              >
                {QUICK_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                      link.href === "/pos"
                        ? "border-[#D95B26]/50 bg-[#D95B26]/15 text-white hover:bg-[#D95B26]"
                        : "border-white/15 bg-white/5 text-white/85 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {/* 4-Tab Navigation */}
          <nav
            aria-label="Navigasi CMS Admin"
            className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#D95B26] text-white"
                      : "bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {typeof tab.badge === "number" && tab.badge > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        active
                          ? "bg-white text-[#D95B26]"
                          : tab.highlightBadge
                          ? "bg-[#D95B26] text-white"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        {error && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchAllData(false)}
              className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {activeTab === "overview" && (
          <OverviewCmsTab
            menuItems={menuItems}
            bookings={bookings}
            tables={tables}
            analytics={analytics}
            loading={initialLoading}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === "menu" && (
          <MenuCmsTab
            menuItems={menuItems}
            loading={initialLoading}
            onMenuChanged={() => fetchAllData(false)}
          />
        )}

        {activeTab === "events" && (
          <EventsCmsTab
            bookings={bookings}
            loading={initialLoading}
            onBookingsChanged={() => fetchAllData(false)}
          />
        )}

        {activeTab === "store" && (
          <StoreCmsTab
            settings={cmsSettings}
            loading={initialLoading}
            onSettingsSaved={(updated) => setCmsSettings(updated)}
          />
        )}
      </main>
    </div>
  );
}
