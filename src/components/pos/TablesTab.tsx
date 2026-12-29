"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { formatIDR, formatTime } from "@/lib/format";
import type { PaymentMethod, TableWithOrders } from "@/types";
import PaymentModal from "./PaymentModal";
import type { ReceiptData } from "./ReceiptModal";
import TableQrCode from "@/components/order/TableQrCode";

interface TablesTabProps {
  tables: TableWithOrders[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onShowReceiptData: (receipt: ReceiptData) => void;
}

const ZONES: Array<TableWithOrders["zone"]> = ["Indoor", "Bar", "Outdoor"];

function statusMeta(status: TableWithOrders["status"]) {
  if (status === "available") {
    return {
      label: "Tersedia",
      badge: "bg-emerald-100 text-emerald-800",
      border: "border-[#DFD9CC] hover:border-emerald-400",
    };
  }
  if (status === "billing") {
    return {
      label: "Menunggu Bayar",
      badge: "bg-amber-100 text-amber-900",
      border: "border-amber-300 bg-amber-50/30",
    };
  }
  return {
    label: "Terisi",
    badge: "bg-[#A86420]/15 text-[#A86420]",
    border: "border-[#A86420]/40 bg-[#A86420]/[0.03]",
  };
}

export default function TablesTab({
  tables,
  loading,
  onRefresh,
  onShowReceiptData,
}: TablesTabProps) {
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [settleOpen, setSettleOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === selectedTableId) ?? null,
    [tables, selectedTableId]
  );

  useEffect(() => {
    if (!selectedTableId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !settleOpen) {
        setSelectedTableId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedTableId, settleOpen]);

  const handleSettleBill = async ({
    paymentMethod,
    amountPaid,
  }: {
    paymentMethod: PaymentMethod;
    amountPaid: number;
  }) => {
    if (!selectedTable) return;
    setSubmitting(true);
    setActionError(null);

    const unpaidOrders = selectedTable.activeOrders.filter(
      (o) => o.paymentStatus === "unpaid"
    );

    try {
      const res = await fetch(`/api/tables/${selectedTable.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "settle_bill",
          paymentMethod,
          amountPaid,
        }),
      });

      const data = (await res.json()) as {
        table?: TableWithOrders;
        error?: string;
      };
      if (!res.ok || !data.table) {
        throw new Error(data.error ?? "Gagal melunasi tagihan meja.");
      }

      const combinedItems = unpaidOrders.flatMap((o) => o.items);
      const subtotal = unpaidOrders.reduce((s, o) => s + o.subtotal, 0);
      const taxAmount = unpaidOrders.reduce((s, o) => s + o.taxAmount, 0);
      const total = unpaidOrders.reduce((s, o) => s + o.total, 0);
      const orderNumbers = unpaidOrders.map((o) => o.orderNumber).join(", ");

      setSettleOpen(false);
      await onRefresh();

      onShowReceiptData({
        orderNumber: orderNumbers || selectedTable.tableNumber,
        createdAt: new Date().toISOString(),
        sourceLabel: `Pelunasan Meja · ${selectedTable.tableNumber}`,
        customerName:
          unpaidOrders[0]?.customerName ?? `Tamu ${selectedTable.tableNumber}`,
        items: combinedItems,
        subtotal,
        taxAmount,
        total,
        paymentMethod,
        amountPaid,
        changeAmount:
          paymentMethod === "cash" ? Math.max(0, amountPaid - total) : 0,
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal melunasi tagihan."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClearTable = async (tableId: string) => {
    setSubmitting(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/tables/${tableId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_table" }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal mengosongkan meja.");
      }
      await onRefresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal mengosongkan meja."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 animate-pulse rounded-3xl border border-[#DFD9CC] bg-white"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#DFD9CC] bg-white px-5 py-4">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight uppercase">
            Denah Meja Layung (12 Meja)
          </h2>
          <p className="text-xs text-[#556058]">
            Ketuk kartu meja untuk melihat pesanan aktif, melunasi tagihan, atau
            mengosongkan meja.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
            Tersedia: {tables.filter((t) => t.status === "available").length}
          </span>
          <span className="rounded-full bg-[#A86420]/15 px-3 py-1 text-[#A86420]">
            Terisi: {tables.filter((t) => t.status === "occupied").length}
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-900">
            Menunggu Bayar: {tables.filter((t) => t.status === "billing").length}
          </span>
        </div>
      </div>

      {ZONES.map((zone) => {
        const zoneTables = tables.filter((t) => t.zone === zone);
        return (
          <section key={zone} className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#A86420]" />
              <h3 className="font-display text-lg font-bold tracking-wide text-[#1E2822] uppercase">
                Area {zone}
              </h3>
              <span className="text-xs text-[#556058]">
                ({zoneTables.length} meja)
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {zoneTables.map((table) => {
                const meta = statusMeta(table.status);
                const selected = selectedTableId === table.id;
                return (
                  <button
                    key={table.id}
                    type="button"
                    onClick={() => {
                      setActionError(null);
                      setSelectedTableId(table.id);
                    }}
                    className={`flex flex-col rounded-3xl border bg-white p-4 text-left transition ${
                      selected
                        ? "border-[#1E2822] ring-2 ring-[#1E2822]/15"
                        : meta.border
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xl font-bold text-[#1E2822]">
                          {table.tableNumber}
                        </span>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#556058]">
                          <Users className="h-3.5 w-3.5" />
                          <span>
                            {table.zone} · {table.capacity} kursi
                          </span>
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    <div className="mt-4 flex items-end justify-between border-t border-[#DFD9CC] pt-3 text-xs">
                      <div>
                        <span className="block text-[11px] text-[#556058]">
                          Pesanan Aktif
                        </span>
                        <span className="font-mono font-bold text-[#1E2822]">
                          {table.activeOrderCount} order
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="block text-[11px] text-[#556058]">
                          Tagihan Belum Lunas
                        </span>
                        <span
                          className={`font-mono text-sm font-bold ${
                            table.unpaidTotal > 0
                              ? "text-[#A86420]"
                              : "text-emerald-700"
                          }`}
                        >
                          {formatIDR(table.unpaidTotal)}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Table Detail Drawer */}
      {selectedTable && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-[#1E2822]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="table-drawer-title"
          onClick={() => setSelectedTableId(null)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DFD9CC] px-5 py-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#A86420] uppercase">
                  Detail Meja · Area {selectedTable.zone}
                </p>
                <h3
                  id="table-drawer-title"
                  className="mt-0.5 font-display text-2xl font-bold uppercase"
                >
                  Meja {selectedTable.tableNumber}
                </h3>
                <p className="text-xs text-[#556058]">
                  Kapasitas {selectedTable.capacity} kursi · Status:{" "}
                  <span className="font-semibold text-[#1E2822]">
                    {statusMeta(selectedTable.status).label}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTableId(null)}
                aria-label="Tutup panel detail meja"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F2EB] text-[#1E2822] hover:bg-[#DFD9CC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {actionError && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] p-3">
                  <p className="text-[11px] text-[#556058]">Total Aktif</p>
                  <p className="mt-1 font-mono text-base font-bold text-[#1E2822]">
                    {formatIDR(selectedTable.totalActiveAmount)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] p-3">
                  <p className="text-[11px] text-[#556058]">Belum Dibayar</p>
                  <p className="mt-1 font-mono text-base font-bold text-[#A86420]">
                    {formatIDR(selectedTable.unpaidTotal)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold tracking-wider text-[#556058] uppercase">
                  Pesanan Aktif ({selectedTable.activeOrders.length})
                </p>
                {selectedTable.activeOrders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DFD9CC] bg-[#F5F2EB]/60 py-10 text-center">
                    <UtensilsCrossed className="h-8 w-8 text-[#556058]/45" />
                    <p className="mt-2 text-xs font-semibold text-[#1E2822]">
                      Meja ini sedang kosong
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#556058]">
                      Belum ada pesanan aktif yang terhubung.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedTable.activeOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB]/60 p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#1E2822]">
                            #{ord.orderNumber}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              ord.paymentStatus === "paid"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {ord.paymentStatus === "paid"
                              ? "LUNAS"
                              : "BELUM BAYAR"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#556058]">
                          {ord.customerName} · {formatTime(ord.createdAt)} WIB
                        </p>
                        <ul className="mt-2 space-y-1 border-t border-[#DFD9CC] pt-2 text-xs">
                          {ord.items.map((item, idx) => (
                            <li
                              key={`${ord.id}-${idx}`}
                              className="flex justify-between gap-2"
                            >
                              <span>
                                {item.quantity}x {item.name}
                              </span>
                              <span className="font-mono">
                                {formatIDR(item.lineTotal)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-2 flex justify-between border-t border-[#DFD9CC] pt-1.5 text-xs font-bold">
                          <span>Total (+PB1)</span>
                          <span className="font-mono">{formatIDR(ord.total)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] p-4">
                <p className="mb-3 text-center text-[11px] font-semibold tracking-wider text-[#556058] uppercase">
                  QR Code Meja {selectedTable.tableNumber}
                </p>
                <TableQrCode
                  tableId={selectedTable.id}
                  zone={selectedTable.zone}
                  size={170}
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-[#DFD9CC] bg-white p-5">
              {selectedTable.unpaidTotal > 0 && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setActionError(null);
                    setSettleOpen(true);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A86420] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#8C5117] disabled:opacity-50"
                >
                  <Banknote className="h-4 w-4" />
                  <span>
                    Bayar & Selesaikan Tagihan ({formatIDR(selectedTable.unpaidTotal)})
                  </span>
                </button>
              )}

              <button
                type="button"
                disabled={
                  submitting ||
                  selectedTable.unpaidTotal > 0 ||
                  selectedTable.status === "available"
                }
                onClick={() => handleClearTable(selectedTable.id)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E2822] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2B3830] disabled:bg-[#DFD9CC] disabled:text-[#556058]"
              >
                {selectedTable.status === "available" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Meja Sudah Tersedia</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-4 w-4" />
                    <span>
                      {selectedTable.unpaidTotal > 0
                        ? "Lunasi Tagihan Sebelum Mengosongkan"
                        : "Kosongkan Meja"}
                    </span>
                  </>
                )}
              </button>

              <Link
                href={`/table/${selectedTable.id}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-2.5 text-xs font-semibold text-[#1E2822] hover:border-[#1E2822]/30"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Buka Halaman Meja (/table/{selectedTable.id})</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <PaymentModal
        open={settleOpen && Boolean(selectedTable)}
        title={
          selectedTable
            ? `Pelunasan Meja ${selectedTable.tableNumber}`
            : "Pelunasan Meja"
        }
        subtitle={
          selectedTable
            ? `${selectedTable.unpaidOrderCount} pesanan belum dibayar`
            : undefined
        }
        totalAmount={selectedTable?.unpaidTotal ?? 0}
        submitting={submitting}
        error={actionError}
        onClose={() => setSettleOpen(false)}
        onConfirm={handleSettleBill}
      />
    </div>
  );
}
