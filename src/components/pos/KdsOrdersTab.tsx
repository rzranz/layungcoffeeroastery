"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  ChefHat,
  Clock,
  FileImage,
  Receipt,
  X,
  XCircle,
} from "lucide-react";
import { formatIDR, formatTime } from "@/lib/format";
import type { Order, OrderStatus, PaymentMethod } from "@/types";
import PaymentModal from "./PaymentModal";

interface KdsOrdersTabProps {
  orders: Order[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onShowReceipt: (order: Order) => void;
}

type KdsFilter = "active" | "pending" | "preparing" | "ready" | "completed" | "all";

const FILTERS: Array<{ id: KdsFilter; label: string }> = [
  { id: "active", label: "Aktif" },
  { id: "pending", label: "Menunggu" },
  { id: "preparing", label: "Diproses" },
  { id: "ready", label: "Siap Saji" },
  { id: "completed", label: "Selesai" },
  { id: "all", label: "Semua" },
];

function statusBadge(status: OrderStatus): { label: string; className: string } {
  switch (status) {
    case "pending":
      return { label: "Menunggu", className: "bg-amber-100 text-amber-900" };
    case "preparing":
      return { label: "Sedang Dibuat", className: "bg-blue-100 text-blue-900" };
    case "ready":
      return { label: "Siap Saji", className: "bg-emerald-100 text-emerald-900" };
    case "completed":
      return { label: "Selesai", className: "bg-[#DFD9CC] text-[#1E2822]" };
    case "cancelled":
      return { label: "Dibatalkan", className: "bg-red-100 text-red-800" };
  }
}

export default function KdsOrdersTab({
  orders,
  loading,
  onRefresh,
  onShowReceipt,
}: KdsOrdersTabProps) {
  const [filter, setFilter] = useState<KdsFilter>("active");
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [payingOrder, setPayingOrder] = useState<Order | null>(null);
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [verifyingOrder, setVerifyingOrder] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [verifyBusy, setVerifyBusy] = useState(false);

  const filteredOrders = useMemo(() => {
    return orders.filter((ord) => {
      if (filter === "all") return true;
      if (filter === "active") {
        return (
          ord.status === "pending" ||
          ord.status === "preparing" ||
          ord.status === "ready"
        );
      }
      return ord.status === filter;
    });
  }, [orders, filter]);

  const counts = useMemo(() => {
    return {
      active: orders.filter(
        (o) =>
          o.status === "pending" ||
          o.status === "preparing" ||
          o.status === "ready"
      ).length,
      pending: orders.filter((o) => o.status === "pending").length,
      preparing: orders.filter((o) => o.status === "preparing").length,
      ready: orders.filter((o) => o.status === "ready").length,
      completed: orders.filter((o) => o.status === "completed").length,
      all: orders.length,
    };
  }, [orders]);

  const updateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyOrderId(orderId);
    setActionError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal memperbarui status pesanan.");
      }
      await onRefresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal memperbarui pesanan."
      );
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleVerifyProof = async (
    order: Order,
    decision: "paid" | "rejected"
  ) => {
    setVerifyBusy(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          decision === "paid"
            ? {
                paymentStatus: "paid",
                paymentMethod: order.paymentMethod ?? "manual_transfer",
              }
            : {
                paymentStatus: "rejected",
                paymentRejectionReason:
                  rejectReason.trim() ||
                  "Bukti transfer belum sesuai nominal atau rekening tujuan.",
              }
        ),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal memverifikasi bukti pembayaran.");
      }
      setVerifyingOrder(null);
      setRejectReason("");
      await onRefresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Gagal memverifikasi bukti."
      );
    } finally {
      setVerifyBusy(false);
    }
  };

  const handlePayOrder = async ({
    paymentMethod,
    amountPaid,
  }: {
    paymentMethod: PaymentMethod;
    amountPaid: number;
  }) => {
    if (!payingOrder) return;
    setPaySubmitting(true);
    setPayError(null);
    try {
      const res = await fetch(`/api/orders/${payingOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentStatus: "paid",
          paymentMethod,
          amountPaid,
        }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error ?? "Gagal menyelesaikan pembayaran pesanan.");
      }
      setPayingOrder(null);
      await onRefresh();
      onShowReceipt(data.order);
    } catch (err) {
      setPayError(
        err instanceof Error ? err.message : "Gagal memproses pembayaran."
      );
    } finally {
      setPaySubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#DFD9CC] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#1E2822] text-white"
                    : "border border-[#DFD9CC] bg-[#F5F2EB] text-[#1E2822] hover:border-[#1E2822]/30"
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-white text-[#556058]"
                  }`}
                >
                  {counts[f.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {actionError && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-60 animate-pulse rounded-3xl border border-[#DFD9CC] bg-white"
            />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DFD9CC] bg-white px-6 py-16 text-center">
          <ChefHat className="h-10 w-10 text-[#556058]/40" />
          <h3 className="mt-3 font-display text-2xl font-bold uppercase">
            Belum Ada Antrean
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[#556058]">
            Pesanan masuk dari QR Meja maupun Kasir POS akan langsung tampil di
            sini secara otomatis.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredOrders.map((order) => {
            const st = statusBadge(order.status);
            const isBusy = busyOrderId === order.id;
            const isQr = order.source === "table_qr";
            const sourceText = isQr
              ? `QR MEJA · ${order.tableNumber ?? "-"}`
              : order.source === "pos_dine_in"
              ? `POS DINE-IN · ${order.tableNumber ?? "-"}`
              : "POS TAKEAWAY";

            return (
              <article
                key={order.id}
                className="flex flex-col rounded-3xl border border-[#DFD9CC] bg-white p-4 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#DFD9CC] pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-base font-bold text-[#1E2822]">
                        #{order.orderNumber}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          isQr
                            ? "bg-[#A86420] text-white"
                            : "bg-[#1E2822] text-white"
                        }`}
                      >
                        {sourceText}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#556058]">
                      <span className="font-semibold text-[#1E2822]">
                        {order.customerName}
                      </span>
                      <span>·</span>
                      <Clock className="h-3 w-3" />
                      <span>{formatTime(order.createdAt)} WIB</span>
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${st.className}`}
                    >
                      {st.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        order.paymentStatus === "paid"
                          ? "bg-emerald-100 text-emerald-800"
                          : order.paymentStatus === "pending_verification"
                          ? "bg-amber-100 text-amber-900"
                          : order.paymentStatus === "rejected"
                          ? "bg-red-100 text-red-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {order.paymentStatus === "paid"
                        ? "LUNAS"
                        : order.paymentStatus === "pending_verification"
                        ? "CEK BUKTI"
                        : order.paymentStatus === "rejected"
                        ? "BUKTI DITOLAK"
                        : "BELUM BAYAR"}
                    </span>
                  </div>
                </div>

                <ul className="my-3 flex-1 space-y-2 text-xs">
                  {order.items.map((item, idx) => {
                    const mods = [
                      item.modifiers?.temp,
                      item.modifiers?.sugar,
                      item.modifiers?.extraShot ? "+Extra Shot" : null,
                    ]
                      .filter(Boolean)
                      .join(" · ");

                    return (
                      <li
                        key={`${order.id}-${item.menuItemId}-${idx}`}
                        className="rounded-xl bg-[#F5F2EB] px-3 py-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-[#1E2822]">
                            <span className="font-mono text-[#A86420]">
                              {item.quantity}x
                            </span>{" "}
                            {item.name}
                          </span>
                          <span className="shrink-0 font-mono font-semibold text-[#1E2822]">
                            {formatIDR(item.lineTotal)}
                          </span>
                        </div>
                        {mods && (
                          <p className="mt-0.5 text-[11px] text-[#556058]">
                            {mods}
                          </p>
                        )}
                        {item.modifiers?.notes && (
                          <p className="mt-0.5 text-[11px] font-medium text-[#A86420]">
                            Catatan: {item.modifiers.notes}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <div className="border-t border-[#DFD9CC] pt-3">
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="text-[#556058]">Total (+PB1 10%)</span>
                    <span className="font-mono text-sm font-bold text-[#1E2822]">
                      {formatIDR(order.total)}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {order.status === "pending" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => updateOrderStatus(order.id, "preparing")}
                        className="flex-1 rounded-xl bg-[#1E2822] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2B3830] disabled:opacity-50"
                      >
                        Mulai Buat
                      </button>
                    )}

                    {order.status === "preparing" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => updateOrderStatus(order.id, "ready")}
                        className="flex-1 rounded-xl bg-[#A86420] px-3 py-2 text-xs font-semibold text-white hover:bg-[#8C5117] disabled:opacity-50"
                      >
                        Siap Saji
                      </button>
                    )}

                    {order.status === "ready" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => updateOrderStatus(order.id, "completed")}
                        className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Selesai</span>
                      </button>
                    )}

                    {order.status !== "completed" &&
                      order.status !== "cancelled" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateOrderStatus(order.id, "cancelled")
                          }
                          aria-label={`Batalkan pesanan ${order.orderNumber}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Batalkan</span>
                        </button>
                      )}
                  </div>

                  {order.paymentStatus === "pending_verification" &&
                    order.status !== "cancelled" && (
                      <button
                        type="button"
                        onClick={() => {
                          setRejectReason("");
                          setVerifyingOrder(order);
                        }}
                        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-amber-700"
                      >
                        <FileImage className="h-4 w-4" />
                        <span>
                          Periksa Bukti Transfer ({order.paymentChannel ?? "Manual"})
                        </span>
                      </button>
                    )}

                  {(order.paymentStatus === "unpaid" ||
                    order.paymentStatus === "rejected") &&
                    order.status !== "cancelled" && (
                      <button
                        type="button"
                        onClick={() => {
                          setPayError(null);
                          setPayingOrder(order);
                        }}
                        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#A86420] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#8C5117]"
                      >
                        <Banknote className="h-4 w-4" />
                        <span>Bayar Sekarang ({formatIDR(order.total)})</span>
                      </button>
                    )}

                  {order.paymentStatus === "paid" && (
                    <button
                      type="button"
                      onClick={() => onShowReceipt(order)}
                      className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3 py-2 text-xs font-semibold text-[#1E2822] hover:border-[#1E2822]/30"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      <span>Lihat Struk</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {verifyingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2822]/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Verifikasi Bukti Transfer"
          onClick={() => setVerifyingOrder(null)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DFD9CC] pb-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#8F5318] uppercase">
                  Verifikasi Transfer Manual
                </p>
                <h3 className="mt-0.5 font-display text-2xl font-bold uppercase">
                  #{verifyingOrder.orderNumber} · {formatIDR(verifyingOrder.total)}
                </h3>
                <p className="text-xs text-[#556058]">
                  {verifyingOrder.customerName} · Channel:{" "}
                  {verifyingOrder.paymentChannel ?? "Transfer Manual"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVerifyingOrder(null)}
                aria-label="Tutup modal verifikasi"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F2EB] text-[#1E2822]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              {verifyingOrder.paymentProofDataUrl ? (
                <img
                  src={verifyingOrder.paymentProofDataUrl}
                  alt={`Bukti transfer pesanan ${verifyingOrder.orderNumber}`}
                  className="max-h-72 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] object-contain"
                />
              ) : (
                <div className="rounded-2xl border border-dashed border-[#DFD9CC] bg-[#F5F2EB] p-6 text-center text-xs text-[#556058]">
                  Tamu belum melampirkan gambar bukti transfer.
                </div>
              )}
            </div>

            <div className="mt-4">
              <label
                htmlFor="reject-reason"
                className="mb-1 block text-[11px] font-semibold text-[#556058] uppercase"
              >
                Catatan Penolakan (Jika Ditolak)
              </label>
              <input
                id="reject-reason"
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Misal: Nominal kurang atau gambar buram"
                className="w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3 py-2 text-xs text-[#1E2822]"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={verifyBusy}
                onClick={() => void handleVerifyProof(verifyingOrder, "rejected")}
                className="min-h-[44px] rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                Tolak Bukti
              </button>
              <button
                type="button"
                disabled={verifyBusy}
                onClick={() => void handleVerifyProof(verifyingOrder, "paid")}
                className="min-h-[44px] rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                Terima &amp; Lunas
              </button>
            </div>
          </div>
        </div>
      )}

      <PaymentModal
        open={Boolean(payingOrder)}
        title={
          payingOrder
            ? `Bayar #${payingOrder.orderNumber}`
            : "Bayar Pesanan"
        }
        subtitle={
          payingOrder
            ? `${payingOrder.customerName}${payingOrder.tableNumber ? ` · Meja ${payingOrder.tableNumber}` : ""}`
            : undefined
        }
        totalAmount={payingOrder?.total ?? 0}
        submitting={paySubmitting}
        error={payError}
        onClose={() => setPayingOrder(null)}
        onConfirm={handlePayOrder}
      />
    </div>
  );
}
