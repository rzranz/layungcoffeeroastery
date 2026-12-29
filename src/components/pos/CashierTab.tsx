"use client";

import { useMemo, useState } from "react";
import {
  CreditCard,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { MENU_CATEGORIES } from "@/constants/menu";
import { formatIDR } from "@/lib/format";
import type {
  MenuCategory,
  MenuItem,
  Order,
  OrderItemModifiers,
  PaymentMethod,
  TableWithOrders,
} from "@/types";
import ItemCustomizeModal from "@/components/order/ItemCustomizeModal";
import PaymentModal from "./PaymentModal";

interface CashierTabProps {
  menuItems: MenuItem[];
  tables: TableWithOrders[];
  loading: boolean;
  onOrderCreated: (order: Order) => Promise<void> | void;
}

interface PosCartLine {
  key: string;
  item: MenuItem;
  quantity: number;
  modifiers?: OrderItemModifiers;
}

function buildKey(itemId: string, modifiers?: OrderItemModifiers): string {
  return JSON.stringify({
    itemId,
    temp: modifiers?.temp ?? "",
    sugar: modifiers?.sugar ?? "",
    extraShot: Boolean(modifiers?.extraShot),
    notes: modifiers?.notes?.trim() ?? "",
  });
}

function tableStatusLabel(status: TableWithOrders["status"]): string {
  if (status === "available") return "Tersedia";
  if (status === "occupied") return "Terisi";
  return "Menunggu Bayar";
}

export default function CashierTab({
  menuItems,
  tables,
  loading,
  onOrderCreated,
}: CashierTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | "Semua">("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [orderType, setOrderType] = useState<"pos_dine_in" | "pos_takeaway">("pos_dine_in");
  const [tableId, setTableId] = useState("T01");
  const [customerName, setCustomerName] = useState("");

  const [cart, setCart] = useState<PosCartLine[]>([]);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const catMatch =
        selectedCategory === "Semua" || item.category === selectedCategory;
      const searchMatch =
        q.length === 0 ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const addLine = (payload: {
    item: MenuItem;
    quantity: number;
    modifiers?: OrderItemModifiers;
  }) => {
    const key = buildKey(payload.item.id, payload.modifiers);
    setCart((prev) => {
      const idx = prev.findIndex((line) => line.key === key);
      if (idx >= 0) {
        return prev.map((line, i) =>
          i === idx
            ? { ...line, quantity: line.quantity + payload.quantity }
            : line
        );
      }
      return [
        ...prev,
        {
          key,
          item: payload.item,
          quantity: payload.quantity,
          modifiers: payload.modifiers,
        },
      ];
    });
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.key === key
            ? { ...line, quantity: line.quantity + delta }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const removeLine = (key: string) => {
    setCart((prev) => prev.filter((line) => line.key !== key));
  };

  const totals = useMemo(() => {
    const count = cart.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = cart.reduce((sum, line) => {
      const extra =
        line.item.customizable && line.modifiers?.extraShot
          ? line.item.extraShotPrice
          : 0;
      return sum + (line.item.price + extra) * line.quantity;
    }, 0);
    const taxAmount = Math.round(subtotal * 0.1);
    const total = subtotal + taxAmount;
    return { count, subtotal, taxAmount, total };
  }, [cart]);

  const handleConfirmPayment = async ({
    paymentMethod,
    amountPaid,
  }: {
    paymentMethod: PaymentMethod;
    amountPaid: number;
  }) => {
    setSubmitting(true);
    setPaymentError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: orderType,
          tableId: orderType === "pos_dine_in" ? tableId : null,
          customerName: customerName.trim() || undefined,
          items: cart.map((line) => ({
            menuItemId: line.item.id,
            quantity: line.quantity,
            modifiers: line.modifiers,
          })),
          paymentStatus: "paid",
          paymentMethod,
          amountPaid,
        }),
      });

      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error ?? "Gagal memproses pembayaran pesanan.");
      }

      setCart([]);
      setCustomerName("");
      setPaymentOpen(false);
      await onOrderCreated(data.order);
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : "Gagal memproses pembayaran."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Fast-Tap Menu Grid */}
      <section className="space-y-4 lg:col-span-8">
        <div className="rounded-3xl border border-[#DFD9CC] bg-white p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#556058]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Cari menu cepat..."
                aria-label="Cari menu kasir"
                className="w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] py-2 pr-9 pl-10 text-sm text-[#1E2822] placeholder:text-[#556058] focus:border-[#A86420] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian menu"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#556058] hover:text-[#1E2822]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <p className="text-xs font-medium text-[#556058]">
              {filteredMenu.length} menu tersedia
            </p>
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {(["Semua", ...MENU_CATEGORIES] as const).map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#1E2822] text-white"
                      : "border border-[#DFD9CC] bg-[#F5F2EB] text-[#1E2822] hover:border-[#1E2822]/30"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-48 animate-pulse rounded-2xl border border-[#DFD9CC] bg-white"
              />
            ))}
          </div>
        ) : filteredMenu.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#DFD9CC] bg-white py-14 text-center">
            <Search className="h-9 w-9 text-[#556058]/40" />
            <p className="mt-3 text-sm font-semibold text-[#1E2822]">
              Menu tidak ditemukan
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
              }}
              className="mt-3 rounded-xl bg-[#1E2822] px-4 py-2 text-xs font-semibold text-white"
            >
              Tampilkan Semua Menu
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {filteredMenu.map((item) => (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#DFD9CC] bg-white transition hover:border-[#A86420]/60 hover:shadow-xs"
              >
                <button
                  type="button"
                  onClick={() =>
                    item.customizable
                      ? setCustomizingItem(item)
                      : addLine({ item, quantity: 1 })
                  }
                  className="flex flex-1 flex-col text-left"
                >
                  <div className="relative h-28 w-full overflow-hidden bg-[#1E2822]">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-2 bottom-2 rounded-md bg-[#1E2822]/85 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                      {formatIDR(item.price)}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <span className="text-[10px] font-semibold tracking-wider text-[#556058] uppercase">
                      {item.category}
                    </span>
                    <h3 className="mt-0.5 line-clamp-2 text-sm font-bold text-[#1E2822]">
                      {item.name}
                    </h3>
                  </div>
                </button>

                <div className="flex items-center gap-1.5 border-t border-[#DFD9CC] px-3 py-2">
                  <button
                    type="button"
                    onClick={() =>
                      addLine({
                        item,
                        quantity: 1,
                        modifiers: item.customizable
                          ? { temp: "Iced", sugar: "Normal" }
                          : undefined,
                      })
                    }
                    className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#A86420] py-1.5 text-[11px] font-semibold text-white hover:bg-[#8C5117]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah</span>
                  </button>
                  {item.customizable && (
                    <button
                      type="button"
                      onClick={() => setCustomizingItem(item)}
                      aria-label={`Atur opsi ${item.name}`}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DFD9CC] bg-[#F5F2EB] text-[#1E2822] hover:border-[#1E2822]/30"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Right: POS Order Panel */}
      <aside className="lg:col-span-4">
        <div className="sticky top-20 flex max-h-[calc(100vh-6rem)] flex-col overflow-hidden rounded-3xl border border-[#DFD9CC] bg-white shadow-xs">
          <div className="border-b border-[#DFD9CC] p-4">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F5F2EB] p-1">
              <button
                type="button"
                onClick={() => setOrderType("pos_dine_in")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                  orderType === "pos_dine_in"
                    ? "bg-[#1E2822] text-white shadow-2xs"
                    : "text-[#556058] hover:text-[#1E2822]"
                }`}
              >
                <UtensilsCrossed className="h-3.5 w-3.5" />
                <span>Dine-In</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderType("pos_takeaway")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                  orderType === "pos_takeaway"
                    ? "bg-[#1E2822] text-white shadow-2xs"
                    : "text-[#556058] hover:text-[#1E2822]"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Takeaway</span>
              </button>
            </div>

            <div className="mt-3 space-y-2.5">
              {orderType === "pos_dine_in" && (
                <div>
                  <label
                    htmlFor="pos-table-select"
                    className="mb-1 block text-[11px] font-semibold tracking-wider text-[#556058] uppercase"
                  >
                    Pilih Meja
                  </label>
                  <select
                    id="pos-table-select"
                    value={tableId}
                    onChange={(event) => setTableId(event.target.value)}
                    className="w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3 py-2 text-xs font-semibold text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
                  >
                    {tables.map((table) => (
                      <option key={table.id} value={table.id}>
                        {table.tableNumber} ({table.zone}) -{" "}
                        {tableStatusLabel(table.status)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label
                  htmlFor="pos-customer-name"
                  className="mb-1 block text-[11px] font-semibold tracking-wider text-[#556058] uppercase"
                >
                  Nama Pelanggan
                </label>
                <input
                  id="pos-customer-name"
                  type="text"
                  maxLength={40}
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder={
                    orderType === "pos_dine_in"
                      ? `Tamu ${tableId}`
                      : "Tamu Takeaway"
                  }
                  className="w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3 py-2 text-xs text-[#1E2822] placeholder:text-[#556058]/75 focus:border-[#A86420] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DFD9CC] bg-[#F5F2EB]/60 py-10 text-center">
                <ShoppingBag className="h-8 w-8 text-[#556058]/45" />
                <p className="mt-2 text-xs font-semibold text-[#1E2822]">
                  Belum ada item dipilih
                </p>
                <p className="mt-0.5 text-[11px] text-[#556058]">
                  Ketuk kartu menu di sebelah kiri untuk menambahkan.
                </p>
              </div>
            ) : (
              cart.map((line) => {
                const extra =
                  line.item.customizable && line.modifiers?.extraShot
                    ? line.item.extraShotPrice
                    : 0;
                const lineTotal = (line.item.price + extra) * line.quantity;
                const mods = [
                  line.modifiers?.temp,
                  line.modifiers?.sugar,
                  line.modifiers?.extraShot ? "+Extra Shot" : null,
                ]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <div
                    key={line.key}
                    className="rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB]/50 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#1E2822]">
                          {line.item.name}
                        </p>
                        {mods && (
                          <p className="text-[11px] text-[#556058]">{mods}</p>
                        )}
                        {line.modifiers?.notes && (
                          <p className="text-[11px] italic text-[#A86420]">
                            {line.modifiers.notes}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLine(line.key)}
                        aria-label={`Hapus ${line.item.name}`}
                        className="rounded p-1 text-[#556058] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-lg border border-[#DFD9CC] bg-white p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQty(line.key, -1)}
                          aria-label={`Kurangi ${line.item.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded text-[#1E2822] hover:bg-[#F5F2EB]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-5 text-center font-mono text-xs font-bold">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(line.key, 1)}
                          aria-label={`Tambah ${line.item.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded text-[#1E2822] hover:bg-[#F5F2EB]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#1E2822]">
                        {formatIDR(lineTotal)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-[#DFD9CC] bg-white p-4">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#556058]">
                <span>Subtotal ({totals.count} item)</span>
                <span className="font-mono font-semibold text-[#1E2822]">
                  {formatIDR(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#556058]">
                <span>PB1 (10%)</span>
                <span className="font-mono font-semibold text-[#1E2822]">
                  {formatIDR(totals.taxAmount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#DFD9CC] pt-2 text-sm font-bold text-[#1E2822]">
                <span>Grand Total</span>
                <span className="font-mono text-base text-[#A86420]">
                  {formatIDR(totals.total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={() => {
                setPaymentError(null);
                setPaymentOpen(true);
              }}
              className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#A86420] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#8C5117] disabled:bg-[#DFD9CC] disabled:text-[#556058]"
            >
              <CreditCard className="h-4 w-4" />
              <span>Proses Pembayaran</span>
            </button>
          </div>
        </div>
      </aside>

      <ItemCustomizeModal
        item={customizingItem}
        onClose={() => setCustomizingItem(null)}
        onConfirm={addLine}
        submitLabel="Tambah ke Kasir"
      />

      <PaymentModal
        open={paymentOpen}
        title={
          orderType === "pos_dine_in"
            ? `Bayar Pesanan · ${tableId}`
            : "Bayar Pesanan Takeaway"
        }
        subtitle={`${totals.count} item · ${customerName.trim() || (orderType === "pos_dine_in" ? `Tamu ${tableId}` : "Tamu Takeaway")}`}
        totalAmount={totals.total}
        submitting={submitting}
        error={paymentError}
        onClose={() => setPaymentOpen(false)}
        onConfirm={handleConfirmPayment}
      />
    </div>
  );
}
