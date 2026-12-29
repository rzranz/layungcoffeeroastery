"use client";

import {
  BarChart3,
  Clock,
  CreditCard,
  Receipt,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { formatDateTime, formatIDR } from "@/lib/format";
import type { ShiftAnalytics } from "@/types";

interface AnalyticsTabProps {
  analytics: ShiftAnalytics | null;
  loading: boolean;
}

export default function AnalyticsTab({
  analytics,
  loading,
}: AnalyticsTabProps) {
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-3xl border border-[#DFD9CC] bg-white"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-3xl border border-[#DFD9CC] bg-white" />
      </div>
    );
  }

  if (!analytics || analytics.totalOrders === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DFD9CC] bg-white px-6 py-16 text-center">
        <BarChart3 className="h-10 w-10 text-[#556058]/40" />
        <h3 className="mt-3 font-display text-2xl font-bold uppercase">
          Belum Ada Data Shift
        </h3>
        <p className="mt-1 max-w-md text-sm text-[#556058]">
          Laporan omzet, metode pembayaran, sumber pesanan, dan menu terlaris
          akan terisi otomatis setelah ada transaksi di Kasir POS atau QR Meja.
        </p>
      </div>
    );
  }

  const paymentRows = [
    {
      label: "Tunai (Cash)",
      amount: analytics.revenueByPaymentMethod.cash,
      barColor: "bg-[#1E2822]",
    },
    {
      label: "QRIS",
      amount: analytics.revenueByPaymentMethod.qris,
      barColor: "bg-[#A86420]",
    },
    {
      label: "Transfer Manual / E-Wallet",
      amount: analytics.revenueByPaymentMethod.manual_transfer ?? 0,
      barColor: "bg-amber-600",
    },
    {
      label: "Kartu / EDC",
      amount: analytics.revenueByPaymentMethod.card,
      barColor: "bg-emerald-600",
    },
  ];
  const maxPayment = Math.max(1, ...paymentRows.map((r) => r.amount));

  const sourceRows = [
    {
      label: "QR Meja",
      count: analytics.ordersBySource.table_qr,
      barColor: "bg-[#A86420]",
    },
    {
      label: "POS Dine-In",
      count: analytics.ordersBySource.pos_dine_in,
      barColor: "bg-[#1E2822]",
    },
    {
      label: "POS Takeaway",
      count: analytics.ordersBySource.pos_takeaway,
      barColor: "bg-amber-600",
    },
  ];
  const maxSource = Math.max(1, ...sourceRows.map((r) => r.count));

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-[#DFD9CC] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#556058]">
            <span>Total Omzet (Lunas)</span>
            <Wallet className="h-4 w-4 text-[#A86420]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1E2822]">
            {formatIDR(analytics.totalRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-[#556058]">
            {analytics.paidOrders} pesanan telah lunas
          </p>
        </div>

        <div className="rounded-3xl border border-[#DFD9CC] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#556058]">
            <span>Total Pesanan</span>
            <Receipt className="h-4 w-4 text-[#1E2822]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1E2822]">
            {analytics.totalOrders}
          </p>
          <p className="mt-1 text-[11px] text-[#556058]">
            {analytics.activeOrders} aktif · {analytics.completedOrders} selesai ·{" "}
            {analytics.cancelledOrders} batal
          </p>
        </div>

        <div className="rounded-3xl border border-[#DFD9CC] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#556058]">
            <span>Rata-rata Order (AOV)</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1E2822]">
            {formatIDR(analytics.averageOrderValue)}
          </p>
          <p className="mt-1 text-[11px] text-[#556058]">
            Berdasarkan pesanan lunas
          </p>
        </div>

        <div className="rounded-3xl border border-[#DFD9CC] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#556058]">
            <span>Belum Dibayar</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#A86420]">
            {analytics.unpaidOrders}
          </p>
          <p className="mt-1 text-[11px] text-[#556058]">
            Meja terisi: {analytics.occupiedTables}/{analytics.totalTables}
          </p>
        </div>
      </div>

      {/* Breakdown Bars */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#DFD9CC] bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold uppercase">
              Metode Pembayaran
            </h3>
            <CreditCard className="h-4 w-4 text-[#556058]" />
          </div>
          <div className="mt-4 space-y-3.5">
            {paymentRows.map((row) => {
              const pct = Math.round((row.amount / maxPayment) * 100);
              return (
                <div key={row.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E2822]">
                      {row.label}
                    </span>
                    <span className="font-mono font-bold text-[#1E2822]">
                      {formatIDR(row.amount)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F5F2EB]">
                    <div
                      className={`h-full rounded-full transition-all ${row.barColor}`}
                      style={{ width: `${row.amount > 0 ? Math.max(6, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-[#DFD9CC] bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold uppercase">
              Sumber Pesanan
            </h3>
            <BarChart3 className="h-4 w-4 text-[#556058]" />
          </div>
          <div className="mt-4 space-y-3.5">
            {sourceRows.map((row) => {
              const pct = Math.round((row.count / maxSource) * 100);
              return (
                <div key={row.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1E2822]">
                      {row.label}
                    </span>
                    <span className="font-mono font-bold text-[#1E2822]">
                      {row.count} order
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F5F2EB]">
                    <div
                      className={`h-full rounded-full transition-all ${row.barColor}`}
                      style={{ width: `${row.count > 0 ? Math.max(6, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Top Selling Menu Table */}
      <section className="overflow-hidden rounded-3xl border border-[#DFD9CC] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD9CC] px-5 py-4">
          <h3 className="font-display text-xl font-bold uppercase">
            Menu Terlaris Shift Ini
          </h3>
          <span className="text-[11px] text-[#556058]">
            Diperbarui: {formatDateTime(analytics.generatedAt)}
          </span>
        </div>

        {analytics.topItems.length === 0 ? (
          <p className="p-6 text-center text-sm text-[#556058]">
            Belum ada item menu terjual pada shift ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DFD9CC] bg-[#F5F2EB] text-xs font-semibold text-[#556058] uppercase">
                  <th className="px-5 py-3">Menu</th>
                  <th className="px-5 py-3 text-right">Qty Terjual</th>
                  <th className="px-5 py-3 text-right">Total Pendapatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFD9CC]">
                {analytics.topItems.map((item, idx) => (
                  <tr key={item.menuItemId} className="hover:bg-[#F5F2EB]/50">
                    <td className="px-5 py-3 font-semibold text-[#1E2822]">
                      <span className="mr-2 font-mono text-xs text-[#A86420]">
                        0{idx + 1}
                      </span>
                      {item.name}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-[#1E2822]">
                      {item.quantity}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-[#1E2822]">
                      {formatIDR(item.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
