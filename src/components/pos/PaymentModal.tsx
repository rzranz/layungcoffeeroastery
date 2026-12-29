"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  QrCode,
  X,
} from "lucide-react";
import { formatIDR } from "@/lib/format";
import type { PaymentMethod } from "@/types";

interface PaymentModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  totalAmount: number;
  submitting?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: (payload: {
    paymentMethod: PaymentMethod;
    amountPaid: number;
  }) => void;
}

const METHODS: Array<{
  id: PaymentMethod;
  label: string;
  desc: string;
  icon: typeof Banknote;
}> = [
  { id: "cash", label: "Tunai (Cash)", desc: "Hitung kembalian otomatis", icon: Banknote },
  { id: "qris", label: "QRIS", desc: "Scan QRIS Layung", icon: QrCode },
  { id: "card", label: "Kartu / EDC", desc: "Debit atau Kredit", icon: CreditCard },
];

export default function PaymentModal({
  open,
  title,
  subtitle,
  totalAmount,
  submitting = false,
  error = null,
  onClose,
  onConfirm,
}: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [cashInput, setCashInput] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    setMethod("cash");
    setCashInput(String(totalAmount));
  }, [open, totalAmount]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const parsedCash = Number.parseInt(cashInput.replace(/[^\d]/g, ""), 10);
  const cashAmount = Number.isFinite(parsedCash) ? parsedCash : 0;
  const changeAmount = cashAmount - totalAmount;
  const isCashInsufficient = method === "cash" && cashAmount < totalAmount;

  const quickNominals = [
    { label: "Uang Pas", value: totalAmount },
    { label: "Rp 50.000", value: 50000 },
    { label: "Rp 100.000", value: 100000 },
    { label: "Rp 200.000", value: 200000 },
  ];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting || isCashInsufficient) return;
    onConfirm({
      paymentMethod: method,
      amountPaid: method === "cash" ? cashAmount : totalAmount,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161514]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#E6E1DA] bg-white p-5 shadow-2xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E6E1DA] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#D95B26] uppercase">
              Pembayaran Kasir
            </p>
            <h2
              id="payment-modal-title"
              className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#161514] uppercase"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[#6B655F]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Tutup modal pembayaran"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F5F2] text-[#161514] transition hover:bg-[#E6E1DA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="flex items-center justify-between rounded-2xl bg-[#161514] px-4 py-3.5 text-white">
            <span className="text-xs font-medium text-white/75 uppercase">
              Total Tagihan
            </span>
            <span className="font-mono text-2xl font-bold text-[#F7F5F2]">
              {formatIDR(totalAmount)}
            </span>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-[#6B655F] uppercase">
              Pilih Metode Pembayaran
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {METHODS.map((item) => {
                const Icon = item.icon;
                const active = method === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMethod(item.id)}
                    className={`flex flex-col items-center rounded-2xl border p-3 text-center transition ${
                      active
                        ? "border-[#D95B26] bg-[#D95B26]/10 text-[#161514]"
                        : "border-[#E6E1DA] bg-[#F7F5F2] text-[#6B655F] hover:border-[#161514]/30"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${
                        active ? "text-[#D95B26]" : "text-[#6B655F]"
                      }`}
                    />
                    <span className="mt-1.5 text-xs font-bold text-[#161514]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {method === "cash" && (
            <div className="space-y-3 rounded-2xl border border-[#E6E1DA] bg-[#F7F5F2] p-4">
              <div>
                <label
                  htmlFor="cash-amount-input"
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-[#6B655F] uppercase"
                >
                  Uang Diterima (Rp)
                </label>
                <input
                  id="cash-amount-input"
                  type="text"
                  inputMode="numeric"
                  value={cashInput}
                  onChange={(event) =>
                    setCashInput(event.target.value.replace(/[^\d]/g, ""))
                  }
                  placeholder="Masukkan nominal tunai"
                  className="w-full rounded-xl border border-[#E6E1DA] bg-white px-3.5 py-2.5 font-mono text-base font-bold text-[#161514] focus:border-[#D95B26] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {quickNominals.map((nom) => (
                  <button
                    key={nom.label}
                    type="button"
                    onClick={() => setCashInput(String(nom.value))}
                    className="rounded-xl border border-[#E6E1DA] bg-white px-2.5 py-2 font-mono text-xs font-semibold text-[#161514] transition hover:border-[#D95B26] hover:text-[#D95B26]"
                  >
                    {nom.label}
                  </button>
                ))}
              </div>

              <div
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold ${
                  isCashInsufficient
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                <span>
                  {isCashInsufficient ? "Nominal Kurang" : "Kembalian"}
                </span>
                <span className="font-mono">
                  {isCashInsufficient
                    ? formatIDR(totalAmount - cashAmount)
                    : formatIDR(changeAmount)}
                </span>
              </div>
            </div>
          )}

          {method === "qris" && (
            <div className="flex flex-col items-center rounded-2xl border border-[#E6E1DA] bg-[#F7F5F2] p-5 text-center">
              <div className="rounded-2xl border border-[#E6E1DA] bg-white p-3 shadow-2xs">
                <svg
                  viewBox="0 0 110 110"
                  className="h-36 w-36"
                  aria-label="Kode QRIS Layung Coffee"
                >
                  <rect width="110" height="110" rx="8" fill="#FFFFFF" />
                  <rect x="8" y="8" width="26" height="26" rx="4" fill="#161514" />
                  <rect x="13" y="13" width="16" height="16" rx="2" fill="#FFFFFF" />
                  <rect x="17" y="17" width="8" height="8" rx="1" fill="#D95B26" />

                  <rect x="76" y="8" width="26" height="26" rx="4" fill="#161514" />
                  <rect x="81" y="13" width="16" height="16" rx="2" fill="#FFFFFF" />
                  <rect x="85" y="17" width="8" height="8" rx="1" fill="#161514" />

                  <rect x="8" y="76" width="26" height="26" rx="4" fill="#161514" />
                  <rect x="13" y="81" width="16" height="16" rx="2" fill="#FFFFFF" />
                  <rect x="17" y="85" width="8" height="8" rx="1" fill="#161514" />

                  {[
                    [42, 12], [52, 12], [62, 12], [42, 22], [62, 22],
                    [12, 42], [22, 42], [32, 42], [52, 42], [72, 42], [92, 42],
                    [12, 52], [42, 52], [52, 52], [62, 52], [82, 52], [92, 52],
                    [22, 62], [42, 62], [72, 62], [82, 62],
                    [42, 76], [52, 76], [62, 76], [82, 76], [92, 76],
                    [42, 86], [62, 86], [72, 86], [92, 86],
                    [52, 96], [62, 96], [82, 96],
                  ].map(([x, y], idx) => (
                    <rect
                      key={idx}
                      x={x}
                      y={y}
                      width="7"
                      height="7"
                      rx="1.5"
                      fill="#161514"
                    />
                  ))}
                </svg>
              </div>
              <p className="mt-3 text-xs font-bold tracking-wider text-[#161514] uppercase">
                QRIS · LAYUNG COFFEE ROASTERY BDG
              </p>
              <p className="mt-1 text-xs text-[#6B655F]">
                Minta pelanggan scan kode QRIS senilai{" "}
                <span className="font-mono font-bold text-[#161514]">
                  {formatIDR(totalAmount)}
                </span>{" "}
                lalu klik konfirmasi setelah pembayaran masuk.
              </p>
            </div>
          )}

          {method === "card" && (
            <div className="rounded-2xl border border-[#E6E1DA] bg-[#F7F5F2] p-4 text-sm text-[#161514]">
              <div className="flex items-start gap-3">
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-[#D95B26]" />
                <div>
                  <p className="font-semibold">Terminal EDC Layung Bar</p>
                  <p className="mt-1 text-xs text-[#6B655F]">
                    Proses kartu Debit/Kredit pada mesin EDC sebesar{" "}
                    <span className="font-mono font-bold text-[#161514]">
                      {formatIDR(totalAmount)}
                    </span>
                    . Konfirmasi setelah struk EDC disetujui.
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E6E1DA] pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-xl border border-[#E6E1DA] bg-[#F7F5F2] px-4 py-2.5 text-sm font-semibold text-[#161514] hover:border-[#161514]/30"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || isCashInsufficient}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D95B26] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#BF4C1C] disabled:bg-[#E6E1DA] disabled:text-[#6B655F]"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {submitting ? "Memproses..." : "Konfirmasi Pembayaran"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
