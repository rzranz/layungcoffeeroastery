"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, Sparkles, X } from "lucide-react";
import { formatIDR } from "@/lib/format";
import type { DrinkTemp, MenuItem, OrderItemModifiers, SugarLevel } from "@/types";

interface ItemCustomizeModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onConfirm: (payload: {
    item: MenuItem;
    quantity: number;
    modifiers?: OrderItemModifiers;
  }) => void;
  submitLabel?: string;
  contained?: boolean;
}

const TEMP_OPTIONS: DrinkTemp[] = ["Iced", "Hot"];
const SUGAR_OPTIONS: SugarLevel[] = ["Normal", "Less Sugar", "No Sugar"];

export default function ItemCustomizeModal({
  item,
  onClose,
  onConfirm,
  submitLabel = "Tambah ke Pesanan",
  contained = false,
}: ItemCustomizeModalProps) {
  const [temp, setTemp] = useState<DrinkTemp>("Iced");
  const [sugar, setSugar] = useState<SugarLevel>("Normal");
  const [extraShot, setExtraShot] = useState(false);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!item) return;
    setTemp("Iced");
    setSugar("Normal");
    setExtraShot(false);
    setNotes("");
    setQuantity(1);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const extraCost = item.customizable && extraShot ? item.extraShotPrice : 0;
  const unitPrice = item.price + extraCost;
  const lineTotal = unitPrice * quantity;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedNotes = notes.trim();
    const modifiers: OrderItemModifiers | undefined = item.customizable
      ? {
          temp,
          sugar,
          extraShot: extraShot ? true : undefined,
          notes: trimmedNotes || undefined,
        }
      : trimmedNotes
      ? { notes: trimmedNotes }
      : undefined;

    onConfirm({ item, quantity, modifiers });
    onClose();
  };

  return (
    <div
      className={
        contained
          ? "fixed inset-0 z-50 flex items-end justify-center bg-[#161514]/65 p-0 backdrop-blur-xs md:absolute"
          : "fixed inset-0 z-50 flex items-end justify-center bg-[#161514]/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      }
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
      onClick={onClose}
    >
      <div
        className={
          contained
            ? "max-h-[90dvh] w-full overflow-y-auto overscroll-contain rounded-t-3xl border-t border-[#E6E1DA] bg-[#FFFFFF] shadow-2xl md:max-h-[88%]"
            : "max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl border border-[#E6E1DA] bg-[#FFFFFF] shadow-2xl sm:rounded-3xl"
        }
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative h-44 w-full overflow-hidden bg-[#161514]">
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161514]/85 via-[#161514]/25 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal kustomisasi"
            className="absolute top-3.5 right-3.5 flex h-11 w-11 items-center justify-center rounded-full bg-[#161514]/80 text-white transition hover:bg-[#161514]"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute right-4 bottom-3.5 left-4 flex items-end justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-[#D95B26] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white uppercase">
                {item.category}
              </span>
              <h2
                id="customize-modal-title"
                className="mt-1.5 font-display text-2xl font-bold tracking-tight text-white uppercase"
              >
                {item.name}
              </h2>
            </div>
            <span className="shrink-0 rounded-lg bg-[#161514]/80 px-2.5 py-1 font-mono text-sm font-semibold text-[#F7F5F2]">
              {formatIDR(item.price)}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-[#6B655F]">
            {item.description}
          </p>

          {item.customizable && (
            <>
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wider text-[#6B655F] uppercase">
                  Suhu Penyajian
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {TEMP_OPTIONS.map((option) => {
                    const active = temp === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setTemp(option)}
                        className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                          active
                            ? "border-[#161514] bg-[#161514] text-white"
                            : "border-[#E6E1DA] bg-[#F7F5F2] text-[#161514] hover:border-[#161514]/40"
                        }`}
                      >
                        {option === "Iced" ? "Iced (Dingin)" : "Hot (Panas)"}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold tracking-wider text-[#6B655F] uppercase">
                  Tingkat Kemanisan
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {SUGAR_OPTIONS.map((option) => {
                    const active = sugar === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSugar(option)}
                        className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                          active
                            ? "border-[#D95B26] bg-[#D95B26]/10 text-[#D95B26]"
                            : "border-[#E6E1DA] bg-[#F7F5F2] text-[#161514] hover:border-[#161514]/30"
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {item.extraShotPrice > 0 && (
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E6E1DA] bg-[#F7F5F2] px-4 py-3 transition hover:border-[#D95B26]/60">
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={extraShot}
                      onChange={(event) => setExtraShot(event.target.checked)}
                      className="h-4 w-4 rounded border-[#E6E1DA] accent-[#D95B26]"
                    />
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-[#161514]">
                      <Sparkles className="h-4 w-4 text-[#D95B26]" />
                      Extra Shot Espresso
                    </span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#D95B26]">
                    +{formatIDR(item.extraShotPrice)}
                  </span>
                </label>
              )}
            </>
          )}

          <div>
            <label
              htmlFor="item-notes-input"
              className="mb-2 block text-xs font-semibold tracking-wider text-[#6B655F] uppercase"
            >
              Catatan untuk Barista (Opsional)
            </label>
            <input
              id="item-notes-input"
              type="text"
              maxLength={120}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Contoh: sedikit es, susu oat jika tersedia"
              className="w-full rounded-xl border border-[#E6E1DA] bg-[#F7F5F2] px-3.5 py-2.5 text-sm text-[#161514] placeholder:text-[#6B655F]/70 focus:border-[#D95B26] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E1DA] pt-4">
            <div className="flex items-center gap-2 rounded-xl border border-[#E6E1DA] bg-[#F7F5F2] p-1">
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                aria-label="Kurangi jumlah"
                className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#161514] shadow-2xs transition hover:bg-[#E6E1DA]/50"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center font-mono text-sm font-bold text-[#161514]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((prev) => Math.min(20, prev + 1))}
                aria-label="Tambah jumlah"
                className="flex h-11 w-11 items-center justify-center rounded-lg bg-white text-[#161514] shadow-2xs transition hover:bg-[#E6E1DA]/50"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="submit"
              className="flex min-h-[48px] flex-1 items-center justify-between gap-3 rounded-xl bg-[#C84E1B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#AD4114]"
            >
              <span>{submitLabel}</span>
              <span className="font-mono text-sm font-bold">
                {formatIDR(lineTotal)}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
