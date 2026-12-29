"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  ChefHat,
  CreditCard,
  LayoutGrid,
  QrCode,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import type {
  MenuItem,
  Order,
  ShiftAnalytics,
  TableWithOrders,
} from "@/types";
import AnalyticsTab from "./AnalyticsTab";
import CashierTab from "./CashierTab";
import KdsOrdersTab from "./KdsOrdersTab";
import ReceiptModal, { orderToReceipt, type ReceiptData } from "./ReceiptModal";
import TablesTab from "./TablesTab";

type PosTab = "cashier" | "kds" | "tables" | "analytics";

export default function PosWorkspace() {
  const [activeTab, setActiveTab] = useState<PosTab>("cashier");

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<TableWithOrders[]>([]);
  const [analytics, setAnalytics] = useState<ShiftAnalytics | null>(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const fetchOperationalData = useCallback(async (isInitial = false) => {
    if (!isInitial) setSyncing(true);
    try {
      const requests: Array<Promise<Response>> = [
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/tables", { cache: "no-store" }),
        fetch("/api/analytics", { cache: "no-store" }),
      ];

      if (isInitial) {
        requests.push(fetch("/api/menu?available=true", { cache: "no-store" }));
      }

      const responses = await Promise.all(requests);
      if (responses.some((res) => !res.ok)) {
        throw new Error("Gagal menyinkronkan data operasional POS.");
      }

      const ordersJson = (await responses[0].json()) as { orders: Order[] };
      const tablesJson = (await responses[1].json()) as {
        tables: TableWithOrders[];
      };
      const analyticsJson = (await responses[2].json()) as {
        analytics: ShiftAnalytics;
      };

      setOrders(ordersJson.orders ?? []);
      setTables(tablesJson.tables ?? []);
      setAnalytics(analyticsJson.analytics ?? null);

      if (isInitial && responses[3]) {
        const menuJson = (await responses[3].json()) as { items: MenuItem[] };
        setMenuItems(menuJson.items ?? []);
      }

      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyinkronkan POS."
      );
    } finally {
      setInitialLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void fetchOperationalData(true);
    const interval = window.setInterval(() => {
      void fetchOperationalData(false);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [fetchOperationalData]);

  const pendingCount = useMemo(
    () => orders.filter((o) => o.status === "pending").length,
    [orders]
  );

  const tabs: Array<{
    id: PosTab;
    label: string;
    icon: typeof CreditCard;
    badge?: number;
  }> = [
    { id: "cashier", label: "Kasir", icon: CreditCard },
    { id: "kds", label: "Antrean & KDS", icon: ChefHat, badge: pendingCount },
    { id: "tables", label: "Manajemen Meja", icon: LayoutGrid },
    { id: "analytics", label: "Laporan Shift", icon: BarChart3 },
  ];

  const handleOrderCreated = async (order: Order) => {
    await fetchOperationalData(false);
    setReceipt(orderToReceipt(order));
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] pb-12 text-[#1E2822]">
      {/* Top Operational Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#1E2822] text-[#F5F2EB]">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="Kembali ke website Layung Coffee"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/15"
              >
                <ArrowLeft className="h-4 w-4" />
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
                    Layung POS
                  </p>
                  <p className="text-[11px] text-white/65">
                    Kasir, Barista KDS & Meja
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>Live Sync</span>
              </div>

              <button
                type="button"
                onClick={() => void fetchOperationalData(false)}
                aria-label="Segarkan data POS"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <Link
                href="/order"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <QrCode className="h-3.5 w-3.5 text-[#A86420]" aria-hidden="true" />
                <span>Pesan Meja</span>
              </Link>

              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#A86420]" aria-hidden="true" />
                <span>CMS</span>
              </Link>
            </div>
          </div>

          {/* 4-Tab Navigation */}
          <nav
            aria-label="Navigasi ruang kerja POS"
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
                      ? "bg-[#A86420] text-white"
                      : "bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {typeof tab.badge === "number" && tab.badge > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        active
                          ? "bg-white text-[#A86420]"
                          : "bg-[#A86420] text-white"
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
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchOperationalData(false)}
              className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {activeTab === "cashier" && (
          <CashierTab
            menuItems={menuItems}
            tables={tables}
            loading={initialLoading}
            onOrderCreated={handleOrderCreated}
          />
        )}

        {activeTab === "kds" && (
          <KdsOrdersTab
            orders={orders}
            loading={initialLoading}
            onRefresh={() => fetchOperationalData(false)}
            onShowReceipt={(order) => setReceipt(orderToReceipt(order))}
          />
        )}

        {activeTab === "tables" && (
          <TablesTab
            tables={tables}
            loading={initialLoading}
            onRefresh={() => fetchOperationalData(false)}
            onShowReceiptData={(data) => setReceipt(data)}
          />
        )}

        {activeTab === "analytics" && (
          <AnalyticsTab analytics={analytics} loading={initialLoading} />
        )}
      </main>

      <ReceiptModal receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
