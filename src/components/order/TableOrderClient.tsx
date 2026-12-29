"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChefHat,
  Clock,
  Minus,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { MENU_CATEGORIES } from "@/constants/menu";
import { formatIDR, formatTime } from "@/lib/format";
import type {
  MenuCategory,
  MenuItem,
  Order,
  OrderItemModifiers,
  OrderStatus,
  TableWithOrders,
} from "@/types";
import ItemCustomizeModal from "./ItemCustomizeModal";
import TableQrCode from "./TableQrCode";

interface TableOrderClientProps {
  lockedTableId?: string;
  highlightItemId?: string;
}

interface CartLine {
  key: string;
  item: MenuItem;
  quantity: number;
  modifiers?: OrderItemModifiers;
}

const STORAGE_KEY = "layung_customer_orders";

function buildCartKey(itemId: string, modifiers?: OrderItemModifiers): string {
  return JSON.stringify({
    itemId,
    temp: modifiers?.temp ?? "",
    sugar: modifiers?.sugar ?? "",
    extraShot: Boolean(modifiers?.extraShot),
    notes: modifiers?.notes?.trim() ?? "",
  });
}

function summarizeModifiers(modifiers?: OrderItemModifiers): string {
  if (!modifiers) return "";
  const parts: string[] = [];
  if (modifiers.temp) parts.push(modifiers.temp);
  if (modifiers.sugar) parts.push(modifiers.sugar);
  if (modifiers.extraShot) parts.push("+Extra Shot");
  return parts.join(" · ");
}

function loadTrackedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function saveTrackedIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const unique = Array.from(new Set(ids)).slice(0, 20);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Ignore storage quota errors
  }
}

const ORDER_STEPS: Array<{
  status: OrderStatus;
  label: string;
}> = [
  { status: "pending", label: "Menunggu Konfirmasi" },
  { status: "preparing", label: "Sedang Dibuat Barista" },
  { status: "ready", label: "Siap Disajikan" },
  { status: "completed", label: "Selesai" },
];

function getStepIndex(status: OrderStatus): number {
  if (status === "pending") return 0;
  if (status === "preparing") return 1;
  if (status === "ready") return 2;
  if (status === "completed") return 3;
  return -1;
}

export default function TableOrderClient({
  lockedTableId,
  highlightItemId,
}: TableOrderClientProps) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [tables, setTables] = useState<TableWithOrders[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | "Semua">("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTableId, setSelectedTableId] = useState<string>(lockedTableId ?? "T01");
  const [customerName, setCustomerName] = useState("");

  const [cart, setCart] = useState<CartLine[]>([]);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastSubmittedOrder, setLastSubmittedOrder] = useState<Order | null>(null);

  const [trackedIds, setTrackedIds] = useState<string[]>([]);
  const [trackedOrders, setTrackedOrders] = useState<Order[]>([]);
  const [trackerOpen, setTrackerOpen] = useState(false);
  const trackerRef = useRef<HTMLElement | null>(null);
  const highlightHandledRef = useRef(false);

  useEffect(() => {
    if (lockedTableId) {
      setSelectedTableId(lockedTableId);
    }
  }, [lockedTableId]);

  useEffect(() => {
    setTrackedIds(loadTrackedIds());
  }, []);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [menuRes, tablesRes] = await Promise.all([
        fetch("/api/menu?available=true", { cache: "no-store" }),
        fetch("/api/tables", { cache: "no-store" }),
      ]);

      if (!menuRes.ok || !tablesRes.ok) {
        throw new Error("Gagal mengambil data menu dan meja dari server.");
      }

      const menuData = (await menuRes.json()) as { items: MenuItem[] };
      const tablesData = (await tablesRes.json()) as { tables: TableWithOrders[] };
      setMenuItems(menuData.items ?? []);
      setTables(tablesData.tables ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat memuat katalog menu."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchInitialData();
  }, [fetchInitialData]);

  useEffect(() => {
    if (!highlightItemId || menuItems.length === 0 || highlightHandledRef.current) {
      return;
    }
    const target = menuItems.find((item) => item.id === highlightItemId);
    if (target) {
      highlightHandledRef.current = true;
      setCustomizingItem(target);
    }
  }, [highlightItemId, menuItems]);

  const pollOrders = useCallback(async (ids: string[]) => {
    if (ids.length === 0) {
      setTrackedOrders([]);
      return;
    }
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { orders: Order[] };
      const idSet = new Set(ids);
      const matched = (data.orders ?? []).filter((ord) => idSet.has(ord.id));
      setTrackedOrders(matched);
    } catch {
      // Silent retry on next poll interval
    }
  }, []);

  useEffect(() => {
    void pollOrders(trackedIds);
    if (trackedIds.length === 0) return;
    const interval = window.setInterval(() => {
      void pollOrders(trackedIds);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [trackedIds, pollOrders]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (qrModalOpen) setQrModalOpen(false);
        if (mobileCartOpen) setMobileCartOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [qrModalOpen, mobileCartOpen]);

  const activeTableInfo = useMemo(
    () => tables.find((t) => t.id === selectedTableId) ?? null,
    [tables, selectedTableId]
  );

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat =
        selectedCategory === "Semua" || item.category === selectedCategory;
      const matchesSearch =
        q.length === 0 ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const addToCart = useCallback(
    (payload: {
      item: MenuItem;
      quantity: number;
      modifiers?: OrderItemModifiers;
    }) => {
      const key = buildCartKey(payload.item.id, payload.modifiers);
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
      setSubmitError(null);
    },
    []
  );

  const updateCartQuantity = (key: string, delta: number) => {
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

  const removeCartLine = (key: string) => {
    setCart((prev) => prev.filter((line) => line.key !== key));
  };

  const cartSummary = useMemo(() => {
    const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = cart.reduce((sum, line) => {
      const extra =
        line.item.customizable && line.modifiers?.extraShot
          ? line.item.extraShotPrice
          : 0;
      return sum + (line.item.price + extra) * line.quantity;
    }, 0);
    const taxAmount = Math.round(subtotal * 0.1);
    const total = subtotal + taxAmount;
    return { itemCount, subtotal, taxAmount, total };
  }, [cart]);

  const handleSubmitOrder = async () => {
    if (cart.length === 0 || submitting) return;
    if (!selectedTableId) {
      setSubmitError("Pilih nomor meja terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "table_qr",
          tableId: selectedTableId,
          customerName: customerName.trim() || undefined,
          items: cart.map((line) => ({
            menuItemId: line.item.id,
            quantity: line.quantity,
            modifiers: line.modifiers,
          })),
        }),
      });

      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error ?? "Gagal mengirim pesanan ke barista.");
      }

      const nextIds = [data.order.id, ...trackedIds.filter((id) => id !== data.order!.id)];
      saveTrackedIds(nextIds);
      setTrackedIds(nextIds);
      setTrackedOrders((prev) => [
        data.order!,
        ...prev.filter((o) => o.id !== data.order!.id),
      ]);
      setLastSubmittedOrder(data.order);
      setCart([]);
      setMobileCartOpen(false);
      setTrackerOpen(true);

      window.setTimeout(() => {
        trackerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal mengirim pesanan."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderCartContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#E6E1DA] px-5 py-4">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-[#161514] uppercase">
            Keranjang Pesanan
          </h2>
          <p className="text-xs text-[#6B655F]">
            {cartSummary.itemCount} item dipilih
          </p>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={() => setCart([])}
            className="text-xs font-semibold text-[#6B655F] underline-offset-2 hover:text-[#D95B26] hover:underline"
          >
            Kosongkan
          </button>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E6E1DA] bg-[#F7F5F2] p-3.5">
          <div>
            <label
              htmlFor="order-customer-name"
              className="mb-1 block text-[11px] font-semibold tracking-wider text-[#6B655F] uppercase"
            >
              Nama Pemesan
            </label>
            <input
              id="order-customer-name"
              type="text"
              maxLength={40}
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Contoh: Raka"
              className="w-full rounded-xl border border-[#E6E1DA] bg-white px-3 py-2 text-sm text-[#161514] placeholder:text-[#6B655F]/70 focus:border-[#D95B26] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="order-table-select"
              className="mb-1 block text-[11px] font-semibold tracking-wider text-[#6B655F] uppercase"
            >
              Nomor Meja
            </label>
            {lockedTableId ? (
              <div className="flex items-center justify-between rounded-xl border border-[#D95B26]/30 bg-[#D95B26]/10 px-3 py-2 text-sm font-semibold text-[#161514]">
                <span>
                  Meja {lockedTableId.replace("T", "")}
                  {activeTableInfo ? ` · ${activeTableInfo.zone}` : ""}
                </span>
                <span className="rounded-md bg-[#D95B26] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                  {lockedTableId}
                </span>
              </div>
            ) : (
              <select
                id="order-table-select"
                value={selectedTableId}
                onChange={(event) => setSelectedTableId(event.target.value)}
                className="w-full rounded-xl border border-[#E6E1DA] bg-white px-3 py-2 text-sm font-medium text-[#161514] focus:border-[#D95B26] focus:outline-none"
              >
                {tables.length > 0
                  ? tables.map((table) => (
                      <option key={table.id} value={table.id}>
                        {table.tableNumber} - {table.zone} ({table.capacity} kursi)
                      </option>
                    ))
                  : Array.from({ length: 12 }, (_, idx) => {
                      const code = `T${String(idx + 1).padStart(2, "0")}`;
                      return (
                        <option key={code} value={code}>
                          Meja {code}
                        </option>
                      );
                    })}
              </select>
            )}
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6E1DA] bg-[#F7F5F2]/60 px-4 py-10 text-center">
            <ShoppingBag className="h-9 w-9 text-[#6B655F]/50" />
            <p className="mt-3 text-sm font-semibold text-[#161514]">
              Keranjang masih kosong
            </p>
            <p className="mt-1 text-xs text-[#6B655F]">
              Pilih kopi atau pastry favorit Anda dari daftar menu.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {cart.map((line) => {
              const extraCost =
                line.item.customizable && line.modifiers?.extraShot
                  ? line.item.extraShotPrice
                  : 0;
              const lineTotal = (line.item.price + extraCost) * line.quantity;
              const modText = summarizeModifiers(line.modifiers);

              return (
                <li
                  key={line.key}
                  className="rounded-2xl border border-[#E6E1DA] bg-white p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#161514]">
                        {line.item.name}
                      </p>
                      {modText && (
                        <p className="mt-0.5 text-xs text-[#6B655F]">{modText}</p>
                      )}
                      {line.modifiers?.notes && (
                        <p className="mt-0.5 text-xs italic text-[#D95B26]">
                          Catatan: {line.modifiers.notes}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCartLine(line.key)}
                      aria-label={`Hapus ${line.item.name} dari keranjang`}
                      className="rounded-lg p-1 text-[#6B655F] transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 rounded-lg border border-[#E6E1DA] bg-[#F7F5F2] p-0.5">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(line.key, -1)}
                        aria-label={`Kurangi jumlah ${line.item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-[#161514] hover:bg-[#E6E1DA]/50"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-6 text-center font-mono text-xs font-bold text-[#161514]">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(line.key, 1)}
                        aria-label={`Tambah jumlah ${line.item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-[#161514] hover:bg-[#E6E1DA]/50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#161514]">
                      {formatIDR(lineTotal)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="border-t border-[#E6E1DA] bg-[#FFFFFF] px-5 py-4">
        <div className="space-y-1.5 text-sm">
          <div className="flex items-center justify-between text-[#6B655F]">
            <span>Subtotal</span>
            <span className="font-mono font-medium text-[#161514]">
              {formatIDR(cartSummary.subtotal)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#6B655F]">
            <span>PB1 (10%)</span>
            <span className="font-mono font-medium text-[#161514]">
              {formatIDR(cartSummary.taxAmount)}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-[#E6E1DA] pt-2 text-base font-bold text-[#161514]">
            <span>Total</span>
            <span className="font-mono text-[#D95B26]">
              {formatIDR(cartSummary.total)}
            </span>
          </div>
        </div>

        {submitError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={cart.length === 0 || submitting}
          onClick={handleSubmitOrder}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D95B26] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#BF4C1C] disabled:bg-[#E6E1DA] disabled:text-[#6B655F]"
        >
          <ChefHat className="h-4 w-4" />
          <span>
            {submitting
              ? "Mengirim Pesanan..."
              : "Kirim Pesanan ke Barista"}
          </span>
        </button>
        <p className="mt-2 text-center text-[11px] text-[#6B655F]">
          Pembayaran dapat dilakukan di kasir setelah pesanan selesai dinikmati.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F5F2] pb-24 text-[#161514] lg:pb-10">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#161514] text-[#F7F5F2]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="Kembali ke beranda Layung Coffee"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#F7F5F2] transition hover:bg-white/15"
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
                  Layung Coffee
                </p>
                <p className="text-[11px] text-white/65">Pesan dari Meja</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {lockedTableId ? (
              <div className="flex items-center gap-2 rounded-xl border border-[#D95B26]/50 bg-[#D95B26]/15 px-3 py-1.5 text-xs font-semibold text-white">
                <UtensilsCrossed className="h-3.5 w-3.5 text-[#D95B26]" />
                <span>
                  Meja {lockedTableId.replace("T", "")}
                  {activeTableInfo ? ` · ${activeTableInfo.zone}` : ""}
                </span>
              </div>
            ) : (
              <label className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white">
                <UtensilsCrossed className="h-3.5 w-3.5 text-[#D95B26]" />
                <span className="sr-only">Pilih Meja</span>
                <select
                  aria-label="Pilih nomor meja aktif"
                  value={selectedTableId}
                  onChange={(event) => setSelectedTableId(event.target.value)}
                  className="bg-transparent text-xs font-semibold text-white focus:outline-none"
                >
                  {tables.length > 0
                    ? tables.map((table) => (
                        <option
                          key={table.id}
                          value={table.id}
                          className="bg-[#161514] text-white"
                        >
                          Meja {table.tableNumber.replace("T", "")} · {table.zone}
                        </option>
                      ))
                    : Array.from({ length: 12 }, (_, idx) => {
                        const code = `T${String(idx + 1).padStart(2, "0")}`;
                        return (
                          <option
                            key={code}
                            value={code}
                            className="bg-[#161514] text-white"
                          >
                            Meja {String(idx + 1).padStart(2, "0")}
                          </option>
                        );
                      })}
                </select>
              </label>
            )}

            <button
              type="button"
              onClick={() => setQrModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              <QrCode className="h-3.5 w-3.5 text-[#D95B26]" />
              <span>QR Meja</span>
            </button>

            {trackedOrders.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setTrackerOpen((prev) => !prev);
                  trackerRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
                className="flex items-center gap-1.5 rounded-xl bg-[#D95B26] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#BF4C1C]"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>Status ({trackedOrders.length})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-12">
        {/* Left Main Area */}
        <main className="space-y-6 lg:col-span-8">
          {/* Submission Confirmation Banner */}
          {lastSubmittedOrder && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-emerald-950">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-bold">
                    Pesanan #{lastSubmittedOrder.orderNumber} terkirim ke bar!
                  </p>
                  <p className="text-xs text-emerald-800">
                    Barista kami akan segera menyiapkan pesanan untuk{" "}
                    {lastSubmittedOrder.tableNumber ?? "meja Anda"}. Pantau progres
                    secara langsung di bawah.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLastSubmittedOrder(null)}
                aria-label="Tutup notifikasi pesanan terkirim"
                className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Live Order Status Tracker */}
          {trackedOrders.length > 0 && (
            <section
              ref={trackerRef}
              className="rounded-3xl border border-[#E6E1DA] bg-white p-5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D95B26]/10 text-[#D95B26]">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-tight uppercase">
                      Status Pesanan Anda
                    </h2>
                    <p className="text-xs text-[#6B655F]">
                      Pembaruan otomatis setiap 4 detik
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTrackerOpen((prev) => !prev)}
                  className="rounded-xl border border-[#E6E1DA] bg-[#F7F5F2] px-3 py-1.5 text-xs font-semibold text-[#161514] hover:border-[#161514]/30"
                >
                  {trackerOpen ? "Sembunyikan" : `Lihat Semua (${trackedOrders.length})`}
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {(trackerOpen ? trackedOrders : trackedOrders.slice(0, 1)).map(
                  (order) => {
                    const stepIdx = getStepIndex(order.status);
                    const isCancelled = order.status === "cancelled";

                    return (
                      <div
                        key={order.id}
                        className="rounded-2xl border border-[#E6E1DA] bg-[#F7F5F2]/70 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-[#161514]">
                              #{order.orderNumber}
                            </span>
                            {order.tableNumber && (
                              <span className="rounded-md bg-[#161514] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                                {order.tableNumber}
                              </span>
                            )}
                            <span className="text-xs text-[#6B655F]">
                              {formatTime(order.createdAt)} WIB
                            </span>
                          </div>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              order.paymentStatus === "paid"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {order.paymentStatus === "paid"
                              ? "Lunas"
                              : "Belum Dibayar - Bayar di Kasir"}
                          </span>
                        </div>

                        {isCancelled ? (
                          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                            Pesanan ini telah dibatalkan oleh kasir/barista.
                          </div>
                        ) : (
                          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {ORDER_STEPS.map((step, idx) => {
                              const completed = idx <= stepIdx;
                              const isCurrent = idx === stepIdx;
                              return (
                                <div
                                  key={step.status}
                                  className={`rounded-xl border px-3 py-2 text-xs transition ${
                                    isCurrent
                                      ? "border-[#D95B26] bg-[#D95B26] font-semibold text-white"
                                      : completed
                                      ? "border-[#161514]/20 bg-[#161514] font-medium text-white"
                                      : "border-[#E6E1DA] bg-white text-[#6B655F]"
                                  }`}
                                >
                                  <span className="block font-mono text-[10px] opacity-75">
                                    0{idx + 1}
                                  </span>
                                  <span className="mt-0.5 block leading-snug">
                                    {step.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div className="mt-3.5 border-t border-[#E6E1DA] pt-3">
                          <ul className="space-y-1 text-xs text-[#161514]">
                            {order.items.map((item, idx) => {
                              const mod = summarizeModifiers(item.modifiers);
                              return (
                                <li
                                  key={`${order.id}-${item.menuItemId}-${idx}`}
                                  className="flex items-start justify-between gap-2"
                                >
                                  <span>
                                    <span className="font-mono font-semibold">
                                      {item.quantity}x
                                    </span>{" "}
                                    {item.name}
                                    {mod && (
                                      <span className="text-[#6B655F]">
                                        {" "}
                                        ({mod})
                                      </span>
                                    )}
                                  </span>
                                  <span className="shrink-0 font-mono font-medium">
                                    {formatIDR(item.lineTotal)}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                          <div className="mt-2 flex items-center justify-between border-t border-[#E6E1DA]/70 pt-2 text-xs font-bold">
                            <span>Total (termasuk PB1 10%)</span>
                            <span className="font-mono text-sm text-[#D95B26]">
                              {formatIDR(order.total)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </section>
          )}

          {/* Hero / Discovery Header */}
          <section className="rounded-3xl border border-[#E6E1DA] bg-white p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#D95B26] uppercase">
                  Layung Roastery Bar · Arcamanik
                </p>
                <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#161514] uppercase sm:text-4xl">
                  Pilih Seduhan Hari Ini
                </h1>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B655F]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Cari kopi, matcha, pastry..."
                  aria-label="Cari menu Layung Coffee"
                  className="w-full rounded-xl border border-[#E6E1DA] bg-[#F7F5F2] py-2.5 pr-9 pl-10 text-sm text-[#161514] placeholder:text-[#6B655F] focus:border-[#D95B26] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[#6B655F] hover:text-[#161514]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Pills */}
            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {(["Semua", ...MENU_CATEGORIES] as const).map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-[#161514] text-white"
                        : "border border-[#E6E1DA] bg-[#F7F5F2] text-[#161514] hover:border-[#161514]/30"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Error State */}
          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
              <div className="flex items-center gap-2.5 text-sm font-medium">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={fetchInitialData}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Coba Lagi</span>
              </button>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-pulse overflow-hidden rounded-3xl border border-[#E6E1DA] bg-white"
                >
                  <div className="h-44 bg-[#E6E1DA]/70" />
                  <div className="space-y-3 p-4">
                    <div className="h-4 w-2/3 rounded bg-[#E6E1DA]" />
                    <div className="h-3 w-full rounded bg-[#E6E1DA]/70" />
                    <div className="h-9 w-full rounded-xl bg-[#E6E1DA]" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredMenu.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#E6E1DA] bg-white px-6 py-14 text-center">
              <Search className="h-10 w-10 text-[#6B655F]/45" />
              <h3 className="mt-3 font-display text-2xl font-bold uppercase">
                Menu Tidak Ditemukan
              </h3>
              <p className="mt-1 max-w-sm text-sm text-[#6B655F]">
                Tidak ada menu yang cocok dengan pencarian &ldquo;{searchQuery}
                &rdquo; pada kategori {selectedCategory}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("Semua");
                }}
                className="mt-4 rounded-xl bg-[#161514] px-4 py-2 text-xs font-semibold text-white hover:bg-[#22201E]"
              >
                Reset Filter Menu
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredMenu.map((item) => {
                const isHighlighted = highlightItemId === item.id;
                return (
                  <article
                    key={item.id}
                    className={`group flex flex-col overflow-hidden rounded-3xl border bg-white transition hover:shadow-md ${
                      isHighlighted
                        ? "border-[#D95B26] ring-2 ring-[#D95B26]/25"
                        : "border-[#E6E1DA]"
                    }`}
                  >
                    <div className="relative h-44 w-full overflow-hidden bg-[#161514]">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      {item.tag && (
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#161514]/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                          <Sparkles className="h-3 w-3 text-[#D95B26]" />
                          {item.tag}
                        </span>
                      )}
                      <span className="absolute right-3 bottom-3 rounded-lg bg-[#161514]/85 px-2.5 py-1 font-mono text-xs font-bold text-white">
                        {formatIDR(item.price)}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-[11px] font-semibold tracking-wider text-[#6B655F] uppercase">
                        {item.category}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-[#161514] uppercase">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#6B655F]">
                        {item.description}
                      </p>

                      <div className="mt-4 flex items-center gap-2">
                        {item.customizable ? (
                          <button
                            type="button"
                            onClick={() => setCustomizingItem(item)}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#161514] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#D95B26]"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span>Kustomisasi & Tambah</span>
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                addToCart({ item, quantity: 1 })
                              }
                              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#D95B26] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#BF4C1C]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>Tambah Cepat</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setCustomizingItem(item)}
                              aria-label={`Tambah catatan untuk ${item.name}`}
                              className="rounded-xl border border-[#E6E1DA] bg-[#F7F5F2] px-3 py-2.5 text-xs font-semibold text-[#161514] hover:border-[#161514]/30"
                            >
                              Catatan
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>

        {/* Desktop Right Cart Sidebar */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-20 flex max-h-[calc(100vh-6rem)] flex-col overflow-hidden rounded-3xl border border-[#E6E1DA] bg-white shadow-xs">
            {renderCartContent()}
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Cart Bar */}
      <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-[#E6E1DA] bg-white/95 p-3 backdrop-blur-md lg:hidden">
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="mx-auto flex w-full max-w-xl items-center justify-between rounded-2xl bg-[#161514] px-4 py-3 text-white shadow-lg transition hover:bg-[#22201E]"
        >
          <span className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D95B26] font-mono text-xs font-bold">
              {cartSummary.itemCount}
            </span>
            <span className="text-left">
              <span className="block text-xs font-semibold">
                Keranjang Meja {selectedTableId}
              </span>
              <span className="block text-[11px] text-white/70">
                Ketuk untuk tinjau & kirim pesanan
              </span>
            </span>
          </span>
          <span className="font-mono text-sm font-bold text-[#F7F5F2]">
            {formatIDR(cartSummary.total)}
          </span>
        </button>
      </div>

      {/* Mobile Cart Slide-Over Drawer */}
      {mobileCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#161514]/65 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang Pesanan"
          onClick={() => setMobileCartOpen(false)}
        >
          <div
            className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileCartOpen(false)}
              aria-label="Tutup keranjang"
              className="absolute top-3.5 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F5F2] text-[#161514] hover:bg-[#E6E1DA]"
            >
              <X className="h-4 w-4" />
            </button>
            {renderCartContent()}
          </div>
        </div>
      )}

      {/* QR Meja Directory Modal */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161514]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E6E1DA] bg-white p-5 shadow-2xl sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E6E1DA] pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#D95B26] uppercase">
                  Akses Langsung Per Meja
                </p>
                <h2
                  id="qr-modal-title"
                  className="mt-0.5 font-display text-2xl font-bold uppercase"
                >
                  QR Code Meja Layung (T01 - T12)
                </h2>
                <p className="mt-1 text-xs text-[#6B655F]">
                  Pilih kartu meja untuk langsung membuka halaman pemesanan khusus
                  meja tersebut.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                aria-label="Tutup modal QR Meja"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F7F5F2] text-[#161514] hover:bg-[#E6E1DA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {(tables.length > 0
                ? tables
                : Array.from({ length: 12 }, (_, idx) => {
                    const id = `T${String(idx + 1).padStart(2, "0")}`;
                    return {
                      id,
                      tableNumber: id,
                      zone: idx < 6 ? "Indoor" : idx < 9 ? "Bar" : "Outdoor",
                      capacity: idx === 11 ? 6 : idx < 2 || (idx >= 6 && idx < 9) ? 2 : 4,
                    };
                  })
              ).map((table) => (
                <Link
                  key={table.id}
                  href={`/table/${table.id}`}
                  onClick={() => setQrModalOpen(false)}
                  className="flex flex-col items-center rounded-2xl border border-[#E6E1DA] bg-[#F7F5F2] p-3 text-center transition hover:border-[#D95B26] hover:bg-white"
                >
                  <TableQrCode
                    tableId={table.id}
                    zone={table.zone}
                    size={112}
                    showActions={false}
                    showUrl={false}
                    compact
                  />
                  <span className="mt-2.5 font-mono text-sm font-bold text-[#161514]">
                    {table.tableNumber}
                  </span>
                  <span className="text-[11px] text-[#6B655F]">
                    {table.zone} · {table.capacity} kursi
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Item Customization Modal */}
      <ItemCustomizeModal
        item={customizingItem}
        onClose={() => setCustomizingItem(null)}
        onConfirm={addToCart}
      />
    </div>
  );
}
