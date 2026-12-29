"use client";

import { useEffect } from "react";
import { Printer, X } from "lucide-react";
import { formatDateTime, formatIDR } from "@/lib/format";
import type { Order, PaymentMethod } from "@/types";

export interface ReceiptData {
  title?: string;
  orderNumber: string;
  createdAt: string;
  sourceLabel: string;
  customerName: string;
  items: Order["items"];
  subtotal: number;
  taxAmount: number;
  total: number;
  paymentMethod: PaymentMethod | null;
  amountPaid: number | null;
  changeAmount: number | null;
}

export function orderToReceipt(order: Order): ReceiptData {
  const sourceLabel =
    order.source === "table_qr"
      ? `QR Meja · ${order.tableNumber ?? "-"}`
      : order.source === "pos_dine_in"
      ? `POS Dine-In · ${order.tableNumber ?? "-"}`
      : "POS Takeaway";

  return {
    orderNumber: order.orderNumber,
    createdAt: order.paidAt ?? order.createdAt,
    sourceLabel,
    customerName: order.customerName,
    items: order.items,
    subtotal: order.subtotal,
    taxAmount: order.taxAmount,
    total: order.total,
    paymentMethod: order.paymentMethod,
    amountPaid: order.amountPaid,
    changeAmount: order.changeAmount,
  };
}

interface ReceiptModalProps {
  receipt: ReceiptData | null;
  onClose: () => void;
}

function paymentMethodLabel(method: PaymentMethod | null): string {
  if (method === "cash") return "TUNAI (CASH)";
  if (method === "qris") return "QRIS";
  if (method === "card") return "KARTU / EDC";
  return "-";
}

export default function ReceiptModal({ receipt, onClose }: ReceiptModalProps) {
  useEffect(() => {
    if (!receipt) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [receipt, onClose]);

  if (!receipt) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2822]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-[#DFD9CC] bg-white p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between print:hidden">
          <h2
            id="receipt-modal-title"
            className="font-display text-xl font-bold tracking-tight text-[#1E2822] uppercase"
          >
            Struk Pembayaran
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup struk pembayaran"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F2EB] text-[#1E2822] hover:bg-[#DFD9CC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Thermal Receipt Surface */}
        <div className="rounded-2xl border border-dashed border-[#1E2822]/30 bg-[#FAF9F6] p-5 font-mono text-xs text-[#1E2822]">
          <div className="border-b border-dashed border-[#1E2822]/30 pb-3 text-center">
            <p className="text-sm font-bold tracking-wider uppercase">
              LAYUNG COFFEE ROASTERY
            </p>
            <p className="mt-0.5 text-[11px] text-[#556058]">
              Jl. Arcamanik Endah, Bandung
            </p>
            <p className="text-[11px] text-[#556058]">
              Buka Setiap Hari · 07.00 - 22.00 WIB
            </p>
          </div>

          <div className="space-y-1 border-b border-dashed border-[#1E2822]/30 py-3 text-[11px]">
            <div className="flex justify-between gap-2">
              <span className="text-[#556058]">No. Order</span>
              <span className="font-bold">#{receipt.orderNumber}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#556058]">Waktu</span>
              <span>{formatDateTime(receipt.createdAt)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#556058]">Layanan</span>
              <span>{receipt.sourceLabel}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#556058]">Pelanggan</span>
              <span>{receipt.customerName}</span>
            </div>
          </div>

          <div className="space-y-2.5 border-b border-dashed border-[#1E2822]/30 py-3">
            {receipt.items.map((item, idx) => {
              const mods = [
                item.modifiers?.temp,
                item.modifiers?.sugar,
                item.modifiers?.extraShot ? "+Extra Shot" : null,
              ]
                .filter(Boolean)
                .join(", ");
              return (
                <div key={`${item.menuItemId}-${idx}`}>
                  <div className="flex justify-between gap-2 font-semibold">
                    <span>
                      {item.quantity}x {item.name}
                    </span>
                    <span className="shrink-0">{formatIDR(item.lineTotal)}</span>
                  </div>
                  {mods && (
                    <p className="pl-4 text-[10px] text-[#556058]">{mods}</p>
                  )}
                  {item.modifiers?.notes && (
                    <p className="pl-4 text-[10px] text-[#556058]">
                      Catatan: {item.modifiers.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-1 border-b border-dashed border-[#1E2822]/30 py-3 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#556058]">Subtotal</span>
              <span>{formatIDR(receipt.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#556058]">PB1 (10%)</span>
              <span>{formatIDR(receipt.taxAmount)}</span>
            </div>
            <div className="flex justify-between pt-1 text-sm font-bold">
              <span>TOTAL</span>
              <span>{formatIDR(receipt.total)}</span>
            </div>
          </div>

          <div className="space-y-1 pt-3 text-[11px]">
            <div className="flex justify-between">
              <span className="text-[#556058]">Metode</span>
              <span className="font-semibold">
                {paymentMethodLabel(receipt.paymentMethod)}
              </span>
            </div>
            {receipt.amountPaid !== null && (
              <div className="flex justify-between">
                <span className="text-[#556058]">Dibayar</span>
                <span>{formatIDR(receipt.amountPaid)}</span>
              </div>
            )}
            {receipt.changeAmount !== null && (
              <div className="flex justify-between font-semibold">
                <span className="text-[#556058]">Kembalian</span>
                <span>{formatIDR(receipt.changeAmount)}</span>
              </div>
            )}
          </div>

          <p className="mt-4 text-center text-[10px] text-[#556058]">
            Terima kasih telah berkunjung ke Layung Coffee!
          </p>
        </div>

        <div className="mt-4 flex items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1E2822] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2B3830]"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak Struk</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-2.5 text-sm font-semibold text-[#1E2822] hover:border-[#1E2822]/30"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
