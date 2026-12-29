"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChefHat,
  Clock,
  Coffee,
  Copy,
  Home,
  Landmark,
  MapPin,
  Minus,
  Plus,
  QrCode,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
  UtensilsCrossed,
  Wallet,
  X,
} from "lucide-react";
import { MENU_CATEGORIES } from "@/constants/menu";
import { SIGNATURE_SPOTLIGHT, STORE_INFO } from "@/constants/landing";
import { formatIDR, formatTime } from "@/lib/format";
import { compressImageFileToDataUrl } from "@/lib/image-compress";
import type {
  CmsStoreSettings,
  MenuCategory,
  MenuItem,
  Order,
  OrderItemModifiers,
  OrderStatus,
  PaymentConfig,
  TableWithOrders,
} from "@/types";
import ItemCustomizeModal from "./ItemCustomizeModal";
import TableQrCode from "./TableQrCode";

interface MobileQrAppClientProps {
  tableId: string;
}

type AppTab = "home" | "menu" | "orders";

interface CartLine {
  key: string;
  item: MenuItem;
  quantity: number;
  modifiers?: OrderItemModifiers;
}

const STORAGE_KEY_PREFIX = "layung_customer_orders_";
const SNAPSHOT_KEY_PREFIX = "layung_customer_snapshots_";
const NAME_STORAGE_KEY = "layung_customer_name";
const SPLASH_SEEN_KEY = "layung_splash_seen";

function getOrderStorageKey(tableId: string): string {
  return `${STORAGE_KEY_PREFIX}${tableId.toUpperCase()}`;
}

function getSnapshotStorageKey(tableId: string): string {
  return `${SNAPSHOT_KEY_PREFIX}${tableId.toUpperCase()}`;
}

function loadOrderSnapshots(tableId: string): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(getSnapshotStorageKey(tableId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

function saveOrderSnapshots(tableId: string, orders: Order[]): void {
  if (typeof window === "undefined") return;
  try {
    // Strip large proof data URL from localStorage cache to avoid quota errors
    const slim = orders.slice(0, 15).map((o) => ({
      ...o,
      paymentProofDataUrl: o.paymentProofDataUrl ? "uploaded" : null,
    }));
    window.localStorage.setItem(
      getSnapshotStorageKey(tableId),
      JSON.stringify(slim)
    );
  } catch {
    // Ignore storage quota errors
  }
}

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

function loadTrackedIds(tableId: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(getOrderStorageKey(tableId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

function saveTrackedIds(tableId: string, ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const unique = Array.from(new Set(ids)).slice(0, 20);
    window.localStorage.setItem(getOrderStorageKey(tableId), JSON.stringify(unique));
  } catch {
    // Ignore storage errors
  }
}

const ORDER_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: "pending", label: "Antri" },
  { status: "preparing", label: "Dibuat" },
  { status: "ready", label: "Siap" },
  { status: "completed", label: "Selesai" },
];

function getStepIndex(status: OrderStatus): number {
  if (status === "pending") return 0;
  if (status === "preparing") return 1;
  if (status === "ready") return 2;
  if (status === "completed") return 3;
  return -1;
}

export default function MobileQrAppClient({ tableId }: MobileQrAppClientProps) {
  const prefersReducedMotion = useReducedMotion();

  // Opening splash choreography: "light" (logo #1) -> "transition" (dark backdrop sweep, logo hides) -> "dark" (delayed logo #2 reveal) -> "done"
  const [splashStage, setSplashStage] = useState<
    "light" | "transition" | "dark" | "done"
  >(prefersReducedMotion ? "done" : "light");
  const [splashKey, setSplashKey] = useState(0);

  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [tables, setTables] = useState<TableWithOrders[]>([]);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedPayMethod, setSelectedPayMethod] = useState<
    "manual_transfer" | "qris"
  >("manual_transfer");
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [copiedAccId, setCopiedAccId] = useState<string | null>(null);
  const [proofDataUrl, setProofDataUrl] = useState<string | null>(null);
  const [proofCompressing, setProofCompressing] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | "Semua">("Semua");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [customerName, setCustomerName] = useState("");

  const [cart, setCart] = useState<CartLine[]>([]);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [qrSheetOpen, setQrSheetOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reorderNotice, setReorderNotice] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const [trackedIds, setTrackedIds] = useState<string[]>([]);
  const [trackedOrders, setTrackedOrders] = useState<Order[]>([]);
  const [ordersHydrated, setOrdersHydrated] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const submittingRef = useRef(false);

  // Run opening animation sequence (skipped if reduced motion or already seen this session, unless replayed via splashKey > 0)
  useEffect(() => {
    if (prefersReducedMotion) {
      setSplashStage("done");
      return;
    }
    if (splashKey === 0) {
      try {
        if (window.sessionStorage.getItem(SPLASH_SEEN_KEY) === "1") {
          setSplashStage("done");
          return;
        }
        window.sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
      } catch {
        // Ignore sessionStorage errors
      }
    }
    setSplashStage("light");
    const toTransitionTimer = window.setTimeout(
      () => setSplashStage("transition"),
      680
    );
    const toDarkRevealTimer = window.setTimeout(
      () => setSplashStage("dark"),
      1250
    );
    const toDoneTimer = window.setTimeout(() => setSplashStage("done"), 2450);
    return () => {
      window.clearTimeout(toTransitionTimer);
      window.clearTimeout(toDarkRevealTimer);
      window.clearTimeout(toDoneTimer);
    };
  }, [prefersReducedMotion, splashKey]);

  // Restore saved customer name & table-scoped tracked orders
  useEffect(() => {
    const savedIds = loadTrackedIds(tableId);
    const savedSnapshots = loadOrderSnapshots(tableId);
    setTrackedIds(savedIds);
    setTrackedOrders(savedSnapshots);
    setOrdersHydrated(false);
    setLastOrder(null);
    setReorderNotice(null);
    setCart([]);
    setProofDataUrl(null);
    try {
      const savedName = window.localStorage.getItem(NAME_STORAGE_KEY);
      if (savedName) setCustomerName(savedName);
    } catch {
      // Ignore
    }
  }, [tableId]);

  const handleCustomerNameChange = (value: string) => {
    setCustomerName(value);
    try {
      if (value.trim()) {
        window.localStorage.setItem(NAME_STORAGE_KEY, value.trim());
      } else {
        window.localStorage.removeItem(NAME_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
  };

  // Lock body scroll on mobile when any overlay/modal is open
  useEffect(() => {
    const hasOverlay = Boolean(customizingItem || cartDrawerOpen || qrSheetOpen);
    if (!hasOverlay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [customizingItem, cartDrawerOpen, qrSheetOpen]);

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [menuRes, tablesRes, cmsRes] = await Promise.all([
        fetch("/api/menu?available=true", { cache: "no-store" }),
        fetch("/api/tables", { cache: "no-store" }),
        fetch("/api/cms", { cache: "no-store" }),
      ]);
      if (!menuRes.ok || !tablesRes.ok) {
        throw new Error("Gagal memuat menu Layung Coffee. Coba muat ulang.");
      }
      const menuData = (await menuRes.json()) as { items: MenuItem[] };
      const tablesData = (await tablesRes.json()) as { tables: TableWithOrders[] };
      setMenuItems(menuData.items ?? []);
      setTables(tablesData.tables ?? []);
      if (cmsRes.ok) {
        const cmsData = (await cmsRes.json()) as { settings?: CmsStoreSettings };
        const cfg = cmsData.settings?.paymentConfig ?? null;
        setPaymentConfig(cfg);
        const firstActive = cfg?.accounts.find((a) => a.active);
        if (firstActive) {
          setSelectedAccountId((prev) => prev || firstActive.id);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kendala koneksi ke server."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchInitialData();
  }, [fetchInitialData]);

  const pollOrders = useCallback(
    async (ids: string[]) => {
      if (ids.length === 0) {
        setTrackedOrders([]);
        setOrdersHydrated(true);
        return;
      }
      try {
        const res = await fetch(
          `/api/orders?tableId=${encodeURIComponent(tableId)}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { orders: Order[] };
        const idSet = new Set(ids);
        const serverMatched = (data.orders ?? []).filter(
          (o) => idSet.has(o.id) && o.tableId === tableId
        );
        // Merge with cached local snapshots so orders don't vanish during serverless /tmp cold starts before DB is attached
        const cached = loadOrderSnapshots(tableId).filter((o) =>
          idSet.has(o.id)
        );
        const mergedMap = new Map<string, Order>();
        for (const ord of cached) mergedMap.set(ord.id, ord);
        for (const ord of serverMatched) mergedMap.set(ord.id, ord);
        const merged = Array.from(mergedMap.values()).sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setTrackedOrders(merged);
        saveOrderSnapshots(tableId, merged);
      } catch {
        // Silent retry next interval
      } finally {
        setOrdersHydrated(true);
      }
    },
    [tableId]
  );

  const activeOrderCount = useMemo(
    () =>
      trackedOrders.filter(
        (o) => o.status !== "completed" && o.status !== "cancelled"
      ).length,
    [trackedOrders]
  );

  useEffect(() => {
    void pollOrders(trackedIds);
  }, [trackedIds, pollOrders]);

  useEffect(() => {
    if (trackedIds.length === 0) return;
    if (ordersHydrated && activeOrderCount === 0) return;
    const interval = window.setInterval(() => {
      void pollOrders(trackedIds);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [trackedIds, ordersHydrated, activeOrderCount, pollOrders]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (cartDrawerOpen) setCartDrawerOpen(false);
        if (qrSheetOpen) setQrSheetOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartDrawerOpen, qrSheetOpen]);

  const activeTable = useMemo(
    () => tables.find((t) => t.id === tableId) ?? null,
    [tables, tableId]
  );

  const featuredItems = useMemo(() => {
    const tagged = menuItems.filter(
      (item) => item.tag === "Best Seller" || item.tag === "Signature" || item.tag === "Must Try"
    );
    return (tagged.length > 0 ? tagged : menuItems).slice(0, 6);
  }, [menuItems]);

  const categoryCards = useMemo(() => {
    return MENU_CATEGORIES.map((category) => {
      const itemsInCat = menuItems.filter((item) => item.category === category);
      return {
        category,
        count: itemsInCat.length,
        image: itemsInCat[0]?.image ?? "/images/layung-logo.jpg",
      };
    }).filter((entry) => entry.count > 0);
  }, [menuItems]);

  const groupedMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = menuItems.filter((item) => {
      const matchesCat =
        selectedCategory === "Semua" || item.category === selectedCategory;
      const matchesQuery =
        q.length === 0 ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    const groups: Array<{ category: MenuCategory; items: MenuItem[] }> = [];
    for (const category of MENU_CATEGORIES) {
      const items = filtered.filter((item) => item.category === category);
      if (items.length > 0) {
        groups.push({ category, items });
      }
    }
    return groups;
  }, [menuItems, selectedCategory, searchQuery]);

  const itemQuantities = useMemo(() => {
    const map = new Map<string, number>();
    for (const line of cart) {
      map.set(line.item.id, (map.get(line.item.id) ?? 0) + line.quantity);
    }
    return map;
  }, [cart]);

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
              ? { ...line, quantity: Math.min(20, line.quantity + payload.quantity) }
              : line
          );
        }
        return [
          ...prev,
          {
            key,
            item: payload.item,
            quantity: Math.min(20, payload.quantity),
            modifiers: payload.modifiers,
          },
        ];
      });
      setSubmitError(null);
    },
    []
  );

  const handleQuickAdd = (item: MenuItem) => {
    if (item.customizable) {
      setCustomizingItem(item);
      return;
    }
    const currentQty = itemQuantities.get(item.id) ?? 0;
    if (currentQty >= 20) return;
    addToCart({ item, quantity: 1 });
  };

  const handleQuickDecrement = (item: MenuItem) => {
    const key = buildCartKey(item.id);
    updateCartQuantity(key, -1);
  };

  const updateCartQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.key === key
            ? { ...line, quantity: Math.min(20, line.quantity + delta) }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const removeCartLine = (key: string) => {
    setCart((prev) => prev.filter((line) => line.key !== key));
  };

  const handleReorder = (order: Order) => {
    let addedCount = 0;
    const skippedNames: string[] = [];

    for (const ordItem of order.items) {
      const found = menuItems.find((m) => m.id === ordItem.menuItemId);
      if (found) {
        addToCart({
          item: found,
          quantity: Math.min(20, ordItem.quantity),
          modifiers: ordItem.modifiers,
        });
        addedCount += 1;
      } else {
        skippedNames.push(ordItem.name);
      }
    }

    if (addedCount === 0) {
      setReorderNotice(
        "Maaf, seluruh item pada pesanan ini sedang tidak tersedia."
      );
      return;
    }

    if (skippedNames.length > 0) {
      setReorderNotice(
        `Beberapa item tidak tersedia dan dilewati: ${skippedNames.join(", ")}.`
      );
    } else {
      setReorderNotice(null);
    }
    setCartDrawerOpen(true);
  };

  const activeAccounts = useMemo(
    () => (paymentConfig?.accounts ?? []).filter((acc) => acc.active),
    [paymentConfig]
  );

  const selectedAccount = useMemo(
    () =>
      activeAccounts.find((a) => a.id === selectedAccountId) ??
      activeAccounts[0] ??
      null,
    [activeAccounts, selectedAccountId]
  );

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
    const baseTotal = subtotal + taxAmount;
    const qrisPercent = paymentConfig?.qrisAdminFeePercent ?? 0.7;
    const qrisFee = Math.round(baseTotal * (qrisPercent / 100));
    const manualFee = paymentConfig?.manualAdminFee ?? 0;
    const paymentFee =
      selectedPayMethod === "qris" ? qrisFee : manualFee;
    const total = baseTotal + paymentFee;
    return {
      itemCount,
      subtotal,
      taxAmount,
      baseTotal,
      qrisPercent,
      qrisFee,
      manualFee,
      paymentFee,
      total,
    };
  }, [cart, paymentConfig, selectedPayMethod]);

  const handleProofFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setProofCompressing(true);
    setSubmitError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file);
      setProofDataUrl(compressed);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal memproses bukti transfer."
      );
    } finally {
      setProofCompressing(false);
    }
  };

  const handleCopyAccount = async (accId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAccId(accId);
      window.setTimeout(() => setCopiedAccId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSubmitOrder = async () => {
    if (cart.length === 0 || submittingRef.current) return;
    if (selectedPayMethod === "manual_transfer" && !proofDataUrl) {
      setSubmitError(
        "Unggah foto/screenshot bukti transfer terlebih dahulu agar kasir dapat memverifikasi."
      );
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "table_qr",
          tableId,
          customerName: customerName.trim() || undefined,
          paymentMethod: selectedPayMethod,
          paymentChannel:
            selectedPayMethod === "manual_transfer"
              ? selectedAccount?.providerName ?? "Transfer Manual"
              : `QRIS (${(paymentConfig?.qrisProvider ?? "midtrans").toUpperCase()})`,
          paymentProofDataUrl:
            selectedPayMethod === "manual_transfer" ? proofDataUrl : null,
          paymentStatus:
            selectedPayMethod === "qris"
              ? "paid"
              : "pending_verification",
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

      if (selectedPayMethod === "qris") {
        // Trigger QRIS API stub so payment gateway integration path is exercised
        void fetch("/api/payments/qris", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber: data.order.orderNumber,
            amount: data.order.total,
            customerName: data.order.customerName,
          }),
        }).catch(() => {});
      }

      const nextIds = [
        data.order.id,
        ...trackedIds.filter((id) => id !== data.order!.id),
      ];
      saveTrackedIds(tableId, nextIds);
      setTrackedIds(nextIds);
      const nextOrders = [
        data.order,
        ...trackedOrders.filter((o) => o.id !== data.order!.id),
      ];
      setTrackedOrders(nextOrders);
      saveOrderSnapshots(tableId, nextOrders);
      setLastOrder(data.order);
      setReorderNotice(null);
      setProofDataUrl(null);
      setCart([]);
      setCartDrawerOpen(false);
      setActiveTab("orders");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal mengirim pesanan."
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const openMenuCategory = (category: MenuCategory | "Semua") => {
    setSelectedCategory(category);
    setActiveTab("menu");
  };

  return (
    <div className="min-h-[100dvh] bg-[#F5F2EB] text-[#1E2822] md:flex md:items-start md:justify-center md:bg-[#E8E2D5] md:px-6 md:py-6 lg:gap-8">
      {/* Mobile Web App Frame (Full-bleed on phones, centered 412px app shell on tablet/desktop) */}
      <div className="relative mx-auto flex min-h-[100dvh] w-full flex-col bg-[#F5F2EB] md:mx-0 md:h-[min(840px,calc(100dvh-3rem))] md:min-h-0 md:w-[412px] md:shrink-0 md:overflow-hidden md:rounded-[2.25rem] md:border md:border-[#1E2822]/15 md:shadow-[0_24px_70px_rgba(22,21,20,0.18)]">
        {/* Opening Splash Animation Overlay (Tap anywhere to skip) */}
        <AnimatePresence>
          {splashStage !== "done" && (
            <motion.div
              key={`splash-${splashKey}`}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3, ease: "easeOut" } }}
              onClick={() => setSplashStage("done")}
              className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden md:absolute"
              aria-label="Memuat Layung Coffee Mobile App. Ketuk untuk lewati."
            >
              {/* Light Base Canvas (Stage 1) */}
              <div className="absolute inset-0 bg-[#F5F2EB]" />

              {/* Dark Forest Pine Curtain (sweeps in during "transition", stays through "dark") */}
              <motion.div
                initial={{ clipPath: "circle(0% at 50% 50%)" }}
                animate={{
                  clipPath:
                    splashStage === "transition" || splashStage === "dark"
                      ? "circle(150% at 50% 50%)"
                      : "circle(0% at 50% 50%)",
                }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 bg-[#1E2822]"
              >
                <div
                  className="absolute inset-0 opacity-45"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 42%, rgba(227,168,87,0.34), transparent 64%)",
                  }}
                />
              </motion.div>

              {/* Stage 1 Emblem (Light Screen — fades out as dark curtain sweeps in) */}
              <AnimatePresence>
                {splashStage === "light" && (
                  <motion.div
                    key="splash-logo-light"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.94, opacity: 0, transition: { duration: 0.25 } }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 flex flex-col items-center px-6 text-center"
                  >
                    <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-[1.75rem] border border-[#1E2822]/15 bg-white shadow-md">
                      <img
                        src="/images/layung-logo.jpg"
                        alt="Logo Layung Coffee Roastery"
                        width={96}
                        height={96}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-5 font-display text-3xl font-extrabold tracking-[0.14em] text-[#1E2822] uppercase">
                      LAYUNG
                    </p>
                    <p className="mt-1 font-mono text-[11px] tracking-[0.22em] text-[#556058] uppercase">
                      COFFEE ROASTERY
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Stage 2 Emblem (Delayed 2nd Reveal on Dark Forest Pine Screen) */}
              <AnimatePresence>
                {splashStage === "dark" && (
                  <motion.div
                    key="splash-logo-dark"
                    initial={{ scale: 0.88, opacity: 0, y: 10 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 flex flex-col items-center px-6 text-center"
                  >
                    <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-[1.75rem] border-2 border-[#E3A857]/60 bg-[#1E2822] shadow-xl">
                      <img
                        src="/images/layung-logo.jpg"
                        alt="Logo Layung Coffee Roastery"
                        width={96}
                        height={96}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-5 font-display text-3xl font-extrabold tracking-[0.14em] text-white uppercase">
                      LAYUNG
                    </p>
                    <p className="mt-1 font-mono text-[11px] tracking-[0.22em] text-white/70 uppercase">
                      COFFEE ROASTERY
                    </p>
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.18 }}
                      className="mt-6 border-t border-white/15 pt-4 font-mono text-xs font-semibold tracking-[0.24em] text-[#E3A857] uppercase"
                    >
                      MEJA {tableId}
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable App Viewport */}
        <div className="flex-1 overflow-y-auto overscroll-contain pb-40">
          {/* Compact Sticky App Header */}
          <header className="sticky top-0 z-20 border-b border-[#DFD9CC] bg-[#F5F2EB]/95 px-4 py-3 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src="/images/layung-logo.jpg"
                  alt="Logo Layung Coffee"
                  width={40}
                  height={40}
                  className="h-10 w-10 shrink-0 rounded-full border border-[#DFD9CC] object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-md bg-[#1E2822] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
                      {tableId}
                    </span>
                    <span className="truncate text-xs font-semibold text-[#8F5318]">
                      Dine-In · {activeTable?.zone ?? "Layung Bar"}
                    </span>
                  </div>
                  <h1 className="truncate font-display text-lg leading-tight font-extrabold tracking-tight text-[#1E2822] uppercase">
                    Layung Coffee Roastery
                  </h1>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setQrSheetOpen(true)}
                aria-label={`Tampilkan QR Code Meja ${tableId}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#DFD9CC] bg-white text-[#1E2822] transition hover:border-[#1E2822] active:scale-95"
              >
                <QrCode className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Loading & Error States */}
          {loading ? (
            <div className="space-y-4 px-4 pt-5" aria-busy="true">
              <div className="h-36 animate-pulse rounded-3xl bg-[#DFD9CC]/70" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-24 animate-pulse rounded-2xl bg-[#DFD9CC]/60" />
                <div className="h-24 animate-pulse rounded-2xl bg-[#DFD9CC]/60" />
              </div>
              <div className="space-y-3 pt-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-24 animate-pulse rounded-2xl bg-white"
                  />
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="px-4 pt-8">
              <div className="rounded-3xl border border-red-200 bg-white p-6 text-center">
                <AlertCircle className="mx-auto h-9 w-9 text-red-600" />
                <p className="mt-3 text-sm font-bold text-[#1E2822]">
                  Menu Belum Dapat Dimuat
                </p>
                <p className="mt-1 text-xs text-[#556058]">{error}</p>
                <button
                  type="button"
                  onClick={() => void fetchInitialData()}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E2822] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* TAB 1: BERANDA */}
              {activeTab === "home" && (
                <div className="space-y-6 px-4 pt-4">
                  {/* Editorial Hero Banner */}
                  <section className="relative overflow-hidden rounded-3xl bg-[#1E2822] p-6 text-white">
                    <img
                      src="/images/layung/lt1-indoor-1.jpg"
                      alt="Suasana bar Layung Coffee Roastery"
                      width={600}
                      height={360}
                      fetchPriority="high"
                      className="absolute inset-0 h-full w-full object-cover opacity-30"
                    />
                    <div className="relative z-10">
                      <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#E3A857] uppercase">
                        MEJA {tableId} · {activeTable?.zone ?? "ARCAMANIK"}
                      </p>
                      <h2 className="mt-2 font-display text-3xl leading-[1.04] font-extrabold tracking-[-0.02em] uppercase">
                        {SIGNATURE_SPOTLIGHT.title}
                      </h2>
                      <p className="mt-2 line-clamp-2 max-w-[42ch] text-xs leading-relaxed text-white/85">
                        {SIGNATURE_SPOTLIGHT.description}
                      </p>
                      <div className="mt-6 flex items-center justify-between gap-4">
                        <span className="font-mono text-sm font-bold text-[#F5F2EB]">
                          {SIGNATURE_SPOTLIGHT.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => openMenuCategory(MENU_CATEGORIES[0] ?? "Semua")}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#A86420] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#8C5117] active:scale-95"
                        >
                          <span>Pesan Sekarang</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Guest Greeting & Name Card */}
                  <section className="rounded-2xl border border-[#DFD9CC] bg-white p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#556058]">
                          Selamat datang di Layung
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#1E2822]">
                          {customerName.trim()
                            ? `Hai, ${customerName.trim()}!`
                            : "Pesan langsung tanpa antri di kasir"}
                        </p>
                      </div>
                      <span className="rounded-xl bg-[#F5F2EB] px-3 py-1.5 font-mono text-xs font-bold text-[#1E2822]">
                        {tableId}
                      </span>
                    </div>
                    <div className="mt-4">
                      <label htmlFor="mobile-guest-name" className="sr-only">
                        Nama Pemesan
                      </label>
                      <input
                        id="mobile-guest-name"
                        type="text"
                        maxLength={40}
                        value={customerName}
                        onChange={(e) => handleCustomerNameChange(e.target.value)}
                        placeholder="Isi nama Anda (opsional, untuk panggilan barista)"
                        className="min-h-[44px] w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-2.5 text-sm text-[#1E2822] placeholder:text-[#556058] focus:border-[#8F5318] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </section>

                  {/* Quick Category Picker (Inspired by 00:05) */}
                  <section>
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl font-bold tracking-tight text-[#1E2822] uppercase">
                        Mau Pesan Apa Hari Ini?
                      </h2>
                      <button
                        type="button"
                        onClick={() => openMenuCategory("Semua")}
                        className="min-h-[44px] px-1 text-xs font-semibold text-[#8F5318] hover:underline"
                      >
                        Lihat Semua
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {categoryCards.slice(0, 4).map((entry) => (
                        <button
                          key={entry.category}
                          type="button"
                          onClick={() => openMenuCategory(entry.category)}
                          className="group flex min-h-[88px] flex-col items-start gap-2.5 rounded-2xl border border-[#DFD9CC] bg-white p-3 text-left transition hover:border-[#8F5318]/50 active:scale-[0.98] min-[370px]:flex-row min-[370px]:items-center"
                        >
                          <img
                            src={entry.image}
                            alt={entry.category}
                            width={48}
                            height={48}
                            className="h-12 w-12 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-xs font-bold leading-snug text-[#1E2822] min-[370px]:text-sm">
                              {entry.category}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-[#556058]">
                              {entry.count} menu
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Rekomendasi Barista */}
                  <section>
                    <div className="flex items-center justify-between">
                      <h2 className="font-display text-xl font-bold tracking-tight text-[#1E2822] uppercase">
                        Pilihan Barista
                      </h2>
                      <span className="font-mono text-xs text-[#556058]">
                        {featuredItems.length} item
                      </span>
                    </div>
                    <div className="mt-3 space-y-3">
                      {featuredItems.map((item) => {
                        const qty = itemQuantities.get(item.id) ?? 0;
                        return (
                          <article
                            key={item.id}
                            className="flex items-center gap-4 rounded-2xl border border-[#DFD9CC] bg-white p-4"
                          >
                            <button
                              type="button"
                              onClick={() => setCustomizingItem(item)}
                              className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F5F2EB]"
                              aria-label={`Lihat detail ${item.name}`}
                            >
                              <img
                                src={item.image}
                                alt={item.name}
                                width={80}
                                height={80}
                                className="h-full w-full object-cover"
                              />
                              {item.tag && (
                                <span className="absolute top-1 left-1 rounded-md bg-[#1E2822]/88 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                                  {item.tag}
                                </span>
                              )}
                            </button>

                            <div className="min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() => setCustomizingItem(item)}
                                className="block w-full text-left"
                              >
                                <h3 className="truncate text-sm font-bold text-[#1E2822]">
                                  {item.name}
                                </h3>
                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#556058]">
                                  {item.description}
                                </p>
                              </button>
                              <div className="mt-3 flex items-center justify-between gap-2">
                                <span className="font-mono text-sm font-bold text-[#1E2822]">
                                  {formatIDR(item.price)}
                                </span>
                                {!item.customizable && qty > 0 ? (
                                  <div className="flex items-center gap-1 rounded-full border border-[#DFD9CC] bg-[#F5F2EB] p-0.5">
                                    <button
                                      type="button"
                                      onClick={() => handleQuickDecrement(item)}
                                      aria-label={`Kurangi ${item.name}`}
                                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1E2822] transition hover:bg-[#DFD9CC]/60 active:scale-95"
                                    >
                                      <Minus className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                    <span className="min-w-6 text-center font-mono text-xs font-bold text-[#1E2822]">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickAdd(item)}
                                      aria-label={`Tambah ${item.name}`}
                                      className="flex h-11 w-11 items-center justify-center rounded-full bg-[#A86420] text-white transition hover:bg-[#8C5117] active:scale-95"
                                    >
                                      <Plus className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleQuickAdd(item)}
                                    aria-label={`Tambah ${item.name} ke keranjang`}
                                    className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#A86420] text-white transition hover:bg-[#8C5117] active:scale-95"
                                  >
                                    <Plus className="h-5 w-5" aria-hidden="true" />
                                    {qty > 0 && (
                                      <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1E2822] px-1 font-mono text-[10px] font-bold text-white">
                                        {qty}
                                      </span>
                                    )}
                                  </button>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>

                  {/* Compact Store Info */}
                  <section className="rounded-2xl border border-[#DFD9CC] bg-white p-4 text-xs text-[#556058]">
                    <div className="flex items-start gap-2.5">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#A86420]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold text-[#1E2822]">
                          {STORE_INFO.brandFullName}
                        </p>
                        <p className="mt-0.5">{STORE_INFO.address}</p>
                        <p className="mt-0.5 font-mono text-[11px]">
                          Buka setiap hari · {STORE_INFO.hoursShort}
                        </p>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 2: MENU (Inspired by 00:19 - 00:24) */}
              {activeTab === "menu" && (
                <div>
                  {/* Sticky Category Pills + Search Button */}
                  <div className="sticky top-[69px] z-10 border-b border-[#DFD9CC] bg-[#F5F2EB]/95 px-4 py-2.5 backdrop-blur-md">
                    <div className="flex items-center gap-2">
                      <div
                        className="flex flex-1 items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none]"
                        role="tablist"
                        aria-label="Filter kategori menu"
                      >
                        {(["Semua", ...MENU_CATEGORIES] as const).map((cat) => {
                          const active = selectedCategory === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setSelectedCategory(cat)}
                              className={`min-h-[40px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                                active
                                  ? "border-[#1E2822] bg-[#1E2822] text-white"
                                  : "border-[#DFD9CC] bg-white text-[#1E2822] hover:border-[#1E2822]/40"
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSearchOpen((prev) => !prev);
                          if (searchOpen) setSearchQuery("");
                        }}
                        aria-label={searchOpen ? "Tutup pencarian menu" : "Cari menu"}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition ${
                          searchOpen
                            ? "border-[#A86420] bg-[#A86420] text-white"
                            : "border-[#DFD9CC] bg-white text-[#1E2822]"
                        }`}
                      >
                        {searchOpen ? (
                          <X className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Search className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {searchOpen && (
                      <div className="mt-2.5">
                        <label htmlFor="mobile-menu-search" className="sr-only">
                          Cari kopi atau pastry
                        </label>
                        <input
                          ref={searchInputRef}
                          id="mobile-menu-search"
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cari kopi, matcha, pastry..."
                          className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] placeholder:text-[#556058] focus:border-[#A86420] focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Categorized Menu Feed */}
                  <div className="space-y-6 px-4 pt-4">
                    {groupedMenu.length === 0 ? (
                      <div className="rounded-3xl border border-dashed border-[#DFD9CC] bg-white px-5 py-12 text-center">
                        <Coffee className="mx-auto h-9 w-9 text-[#556058]/50" />
                        <p className="mt-3 text-sm font-bold text-[#1E2822]">
                          Menu tidak ditemukan
                        </p>
                        <p className="mt-1 text-xs text-[#556058]">
                          Coba kata kunci lain atau pilih kategori Semua.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory("Semua");
                            setSearchQuery("");
                          }}
                          className="mt-4 min-h-[44px] rounded-xl bg-[#1E2822] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Reset Filter
                        </button>
                      </div>
                    ) : (
                      groupedMenu.map((group) => (
                        <section key={group.category}>
                          <div className="flex items-baseline justify-between">
                            <h2 className="font-display text-xl font-bold tracking-tight text-[#1E2822] uppercase">
                              {group.category}
                            </h2>
                            <span className="font-mono text-xs text-[#556058]">
                              {group.items.length} item
                            </span>
                          </div>

                          <div className="mt-3 divide-y divide-[#DFD9CC] overflow-hidden rounded-2xl border border-[#DFD9CC] bg-white">
                            {group.items.map((item) => {
                              const qty = itemQuantities.get(item.id) ?? 0;
                              return (
                                <article
                                  key={item.id}
                                  className="flex items-center gap-4 p-4"
                                >
                                  <button
                                    type="button"
                                    onClick={() => setCustomizingItem(item)}
                                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F5F2EB]"
                                    aria-label={`Kustomisasi ${item.name}`}
                                  >
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      width={80}
                                      height={80}
                                      className="h-full w-full object-cover"
                                    />
                                    {item.tag && (
                                      <span className="absolute top-1 left-1 rounded-md bg-[#1E2822]/88 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                                        {item.tag}
                                      </span>
                                    )}
                                  </button>

                                  <div className="min-w-0 flex-1">
                                    <button
                                      type="button"
                                      onClick={() => setCustomizingItem(item)}
                                      className="block w-full text-left"
                                    >
                                      <h3 className="truncate text-sm font-bold text-[#1E2822]">
                                        {item.name}
                                      </h3>
                                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#556058]">
                                        {item.description}
                                      </p>
                                    </button>

                                    <div className="mt-3 flex items-center justify-between gap-2">
                                      <div>
                                        <span className="font-mono text-sm font-bold text-[#1E2822]">
                                          {formatIDR(item.price)}
                                        </span>
                                        {item.customizable && (
                                          <span className="ml-2 text-[11px] font-medium text-[#556058]">
                                            Bisa custom
                                          </span>
                                        )}
                                      </div>

                                      {!item.customizable && qty > 0 ? (
                                        <div className="flex items-center gap-1 rounded-full border border-[#DFD9CC] bg-[#F5F2EB] p-0.5">
                                          <button
                                            type="button"
                                            onClick={() => handleQuickDecrement(item)}
                                            aria-label={`Kurangi ${item.name}`}
                                            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1E2822] transition hover:bg-[#DFD9CC]/60 active:scale-95"
                                          >
                                            <Minus className="h-4 w-4" aria-hidden="true" />
                                          </button>
                                          <span className="min-w-6 text-center font-mono text-xs font-bold text-[#1E2822]">
                                            {qty}
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => handleQuickAdd(item)}
                                            aria-label={`Tambah ${item.name}`}
                                            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#A86420] text-white transition hover:bg-[#8C5117] active:scale-95"
                                          >
                                            <Plus className="h-4 w-4" aria-hidden="true" />
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => handleQuickAdd(item)}
                                          aria-label={`Tambah ${item.name} ke keranjang`}
                                          className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#A86420] text-white transition hover:bg-[#8C5117] active:scale-95"
                                        >
                                          <Plus className="h-5 w-5" aria-hidden="true" />
                                          {qty > 0 && (
                                            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1E2822] px-1 font-mono text-[10px] font-bold text-white">
                                              {qty}
                                            </span>
                                          )}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </article>
                              );
                            })}
                          </div>
                        </section>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: PESANAN (Inspired by 00:12 - 00:13) */}
              {activeTab === "orders" && (
                <div className="space-y-4 px-4 pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-[#1E2822] uppercase">
                        Pesanan Saya
                      </h2>
                      <p className="text-xs text-[#556058]">
                        Status diperbarui otomatis setiap 4 detik
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void pollOrders(trackedIds)}
                      aria-label="Segarkan status pesanan"
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DFD9CC] bg-white text-[#1E2822]"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {lastOrder && (
                    <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-emerald-950">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold">
                          Pesanan #{lastOrder.orderNumber} diterima bar!
                        </p>
                        <p className="mt-0.5 text-[11px] text-emerald-800">
                          Barista kami segera menyiapkan pesanan untuk Meja {tableId}.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLastOrder(null)}
                        aria-label="Tutup banner konfirmasi"
                        className="rounded-lg p-1 text-emerald-700"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {reorderNotice && (
                    <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-amber-950">
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                        aria-hidden="true"
                      />
                      <p className="flex-1 text-xs">{reorderNotice}</p>
                      <button
                        type="button"
                        onClick={() => setReorderNotice(null)}
                        aria-label="Tutup pemberitahuan"
                        className="rounded-lg p-1 text-amber-800"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {trackedOrders.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-[#DFD9CC] bg-white px-6 py-12 text-center">
                      <ReceiptText className="mx-auto h-10 w-10 text-[#556058]/45" />
                      <p className="mt-3 text-sm font-bold text-[#1E2822]">
                        Belum ada pesanan aktif
                      </p>
                      <p className="mt-1 text-xs text-[#556058]">
                        Pesanan yang Anda kirim dari Meja {tableId} akan tampil
                        secara langsung di sini.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab("menu")}
                        className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#A86420] px-5 py-2.5 text-xs font-semibold text-white"
                      >
                        <Coffee className="h-4 w-4" aria-hidden="true" />
                        <span>Lihat Daftar Menu</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {trackedOrders.map((order) => {
                        const stepIdx = getStepIndex(order.status);
                        const isCancelled = order.status === "cancelled";

                        return (
                          <article
                            key={order.id}
                            className="rounded-2xl border border-[#DFD9CC] bg-white p-4"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs font-bold text-[#1E2822]">
                                    #{order.orderNumber}
                                  </span>
                                  <span className="text-[11px] text-[#556058]">
                                    {formatTime(order.createdAt)}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-xs text-[#556058]">
                                  Dine-In · Meja {order.tableNumber ?? tableId}
                                </p>
                              </div>

                              <span
                                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                  isCancelled
                                    ? "bg-red-50 text-red-700"
                                    : order.status === "completed"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-[#A86420]/12 text-[#A86420]"
                                }`}
                              >
                                {isCancelled
                                  ? "Dibatalkan"
                                  : ORDER_STEPS[Math.max(stepIdx, 0)]?.label}
                              </span>
                            </div>

                            {!isCancelled && (
                              <div className="mt-3.5 grid grid-cols-4 gap-1.5">
                                {ORDER_STEPS.map((step, idx) => {
                                  const reached = idx <= stepIdx;
                                  return (
                                    <div key={step.status} className="space-y-1">
                                      <div
                                        className={`h-1.5 rounded-full ${
                                          reached ? "bg-[#A86420]" : "bg-[#DFD9CC]"
                                        }`}
                                      />
                                      <p
                                        className={`text-[10px] font-semibold ${
                                          reached
                                            ? "text-[#1E2822]"
                                            : "text-[#556058]/70"
                                        }`}
                                      >
                                        {step.label}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            <ul className="mt-3.5 space-y-2 border-t border-[#DFD9CC] pt-3 text-xs">
                              {order.items.map((ordItem, idx) => {
                                const modText = summarizeModifiers(ordItem.modifiers);
                                return (
                                  <li
                                    key={`${order.id}-${idx}`}
                                    className="flex items-start justify-between gap-2"
                                  >
                                    <div className="min-w-0">
                                      <p className="text-[#1E2822]">
                                        <strong className="font-mono">
                                          {ordItem.quantity}x
                                        </strong>{" "}
                                        {ordItem.name}
                                      </p>
                                      {modText && (
                                        <p className="mt-0.5 text-[11px] text-[#556058]">
                                          {modText}
                                        </p>
                                      )}
                                      {ordItem.modifiers?.notes && (
                                        <p className="mt-0.5 text-[11px] italic text-[#8F5318]">
                                          Catatan: {ordItem.modifiers.notes}
                                        </p>
                                      )}
                                    </div>
                                    <span className="shrink-0 font-mono text-[#556058]">
                                      {formatIDR(ordItem.lineTotal)}
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>

                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#DFD9CC] pt-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="text-[11px] text-[#556058]">
                                    Total (+PB1 10%)
                                  </p>
                                  <span
                                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                                      order.paymentStatus === "paid"
                                        ? "bg-emerald-50 text-emerald-700"
                                        : order.paymentStatus === "pending_verification"
                                        ? "bg-amber-50 text-amber-800"
                                        : order.paymentStatus === "rejected"
                                        ? "bg-red-50 text-red-700"
                                        : "bg-[#F5F2EB] text-[#556058]"
                                    }`}
                                  >
                                    {order.paymentStatus === "paid"
                                      ? "Lunas"
                                      : order.paymentStatus === "pending_verification"
                                      ? "Verifikasi Kasir"
                                      : order.paymentStatus === "rejected"
                                      ? "Bukti Ditolak"
                                      : order.paymentMethod === "qris"
                                      ? "QRIS API (Preview)"
                                      : "Bayar di Kasir"}
                                  </span>
                                </div>
                                {order.paymentStatus === "rejected" &&
                                  order.paymentRejectionReason && (
                                    <p className="mt-1 text-[11px] font-medium text-red-700">
                                      {order.paymentRejectionReason}
                                    </p>
                                  )}
                                <p className="mt-0.5 font-mono text-sm font-bold text-[#1E2822]">
                                  {formatIDR(order.total)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleReorder(order)}
                                className="min-h-[44px] rounded-full border border-[#1E2822] px-4 py-1.5 text-xs font-semibold text-[#1E2822] transition hover:bg-[#1E2822] hover:text-white"
                              >
                                Beli Lagi
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Floating Cart Bar (above Bottom Nav) */}
        <AnimatePresence>
          {cartSummary.itemCount > 0 && !cartDrawerOpen && (
            <motion.div
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-x-0 bottom-[80px] z-30 px-4 md:absolute"
            >
              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                className="flex min-h-[54px] w-full items-center justify-between rounded-2xl bg-[#1E2822] px-4 py-3 text-white shadow-lg transition hover:bg-[#2B3830] active:scale-[0.99]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 min-w-8 items-center justify-center rounded-xl bg-[#A86420] px-2 font-mono text-xs font-bold text-white">
                    {cartSummary.itemCount}
                  </span>
                  <div className="text-left">
                    <p className="text-xs font-bold">Lihat Keranjang</p>
                    <p className="text-[11px] text-white/70">
                      Meja {tableId} · Sudah termasuk PB1
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#F5F2EB]">
                  {formatIDR(cartSummary.total)}
                </span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Tab Bar Navigation */}
        <nav
          aria-label="Navigasi Aplikasi Meja"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DFD9CC] bg-white/95 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md md:absolute"
        >
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: "home" as const, label: "Beranda", icon: Home },
              { id: "menu" as const, label: "Menu", icon: UtensilsCrossed },
              { id: "orders" as const, label: "Pesanan", icon: Clock },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 text-[11px] font-semibold transition ${
                    active
                      ? "bg-[#A86420]/12 text-[#8F5318]"
                      : "text-[#556058] hover:text-[#1E2822]"
                  }`}
                >
                  <span className="relative inline-flex">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {tab.id === "orders" && activeOrderCount > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#A86420] px-1 font-mono text-[9px] font-bold text-white">
                        {activeOrderCount}
                      </span>
                    )}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom-Sheet Cart Drawer */}
        <AnimatePresence>
          {cartDrawerOpen && (
            <div
              className="fixed inset-0 z-40 flex items-end justify-center bg-[#1E2822]/60 md:absolute"
              role="dialog"
              aria-modal="true"
              aria-label="Keranjang Pesanan"
              onClick={() => setCartDrawerOpen(false)}
            >
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[86%] w-full flex-col rounded-t-3xl bg-white shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-[#DFD9CC] px-5 py-4">
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-tight text-[#1E2822] uppercase">
                      Keranjang · Meja {tableId}
                    </h2>
                    <p className="text-xs text-[#556058]">
                      {cartSummary.itemCount} item dipilih
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCartDrawerOpen(false)}
                    aria-label="Tutup keranjang"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F2EB] text-[#1E2822]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4">
                  <div>
                    <label
                      htmlFor="drawer-customer-name"
                      className="mb-1 block text-[11px] font-semibold tracking-wider text-[#556058] uppercase"
                    >
                      Nama Pemesan (Opsional)
                    </label>
                    <input
                      id="drawer-customer-name"
                      type="text"
                      maxLength={40}
                      value={customerName}
                      onChange={(e) => handleCustomerNameChange(e.target.value)}
                      placeholder="Contoh: Raka"
                      className="w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {cart.length === 0 ? (
                    <div className="py-10 text-center text-xs text-[#556058]">
                      Keranjang masih kosong.
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {cart.map((line) => {
                        const extra =
                          line.item.customizable && line.modifiers?.extraShot
                            ? line.item.extraShotPrice
                            : 0;
                        const lineTotal =
                          (line.item.price + extra) * line.quantity;
                        const modText = summarizeModifiers(line.modifiers);

                        return (
                          <li
                            key={line.key}
                            className="rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB]/60 p-3.5"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-[#1E2822]">
                                  {line.item.name}
                                </p>
                                {modText && (
                                  <p className="mt-0.5 text-xs text-[#556058]">
                                    {modText}
                                  </p>
                                )}
                                {line.modifiers?.notes && (
                                  <p className="mt-0.5 text-xs italic text-[#A86420]">
                                    Catatan: {line.modifiers.notes}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => removeCartLine(line.key)}
                                aria-label={`Hapus ${line.item.name}`}
                                className="flex h-11 w-11 items-center justify-center rounded-lg text-[#556058] hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between">
                              <div className="flex items-center gap-1.5 rounded-xl border border-[#DFD9CC] bg-white p-0.5">
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(line.key, -1)}
                                  aria-label={`Kurangi ${line.item.name}`}
                                  className="flex h-11 w-11 items-center justify-center rounded-lg text-[#1E2822] hover:bg-[#F5F2EB]"
                                >
                                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <span className="min-w-6 text-center font-mono text-xs font-bold">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQuantity(line.key, 1)}
                                  aria-label={`Tambah ${line.item.name}`}
                                  className="flex h-11 w-11 items-center justify-center rounded-lg text-[#1E2822] hover:bg-[#F5F2EB]"
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              <span className="font-mono text-sm font-bold text-[#1E2822]">
                                {formatIDR(lineTotal)}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {cart.length > 0 && (
                    <div className="space-y-3 border-t border-[#DFD9CC] pt-4">
                      <p className="text-[11px] font-bold tracking-wider text-[#556058] uppercase">
                        Pilih Metode Pembayaran
                      </p>

                      <div className="grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPayMethod("manual_transfer");
                            setSubmitError(null);
                          }}
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                            selectedPayMethod === "manual_transfer"
                              ? "border-[#1E2822] bg-[#F5F2EB]"
                              : "border-[#DFD9CC] bg-white"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-[#1E2822]" />
                            <div>
                              <p className="text-xs font-bold text-[#1E2822]">
                                Transfer Bank / E-Wallet Layung
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#556058]">
                                Upload bukti bayar · Dicek manual oleh kasir
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
                            {cartSummary.manualFee === 0
                              ? "Admin Rp 0"
                              : `+${formatIDR(cartSummary.manualFee)}`}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPayMethod("qris");
                            setSubmitError(null);
                          }}
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                            selectedPayMethod === "qris"
                              ? "border-[#1E2822] bg-[#F5F2EB]"
                              : "border-[#DFD9CC] bg-white"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-[#8F5318]" />
                            <div>
                              <p className="text-xs font-bold text-[#1E2822]">
                                QRIS Otomatis (API Gateway)
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#556058]">
                                Verifikasi otomatis · Biaya layanan {cartSummary.qrisPercent}%
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-md bg-[#F5F2EB] px-2 py-0.5 font-mono text-[10px] font-bold text-[#556058]">
                            +{formatIDR(cartSummary.qrisFee)}
                          </span>
                        </button>
                      </div>

                      {selectedPayMethod === "manual_transfer" ? (
                        <div className="space-y-3 rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] p-3.5">
                          <p className="text-[11px] font-semibold text-[#556058]">
                            Pilih rekening tujuan transfer:
                          </p>
                          <div className="space-y-2">
                            {activeAccounts.map((acc) => {
                              const isChosen = selectedAccount?.id === acc.id;
                              return (
                                <div
                                  key={acc.id}
                                  className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${
                                    isChosen
                                      ? "border-[#1E2822] bg-white"
                                      : "border-[#DFD9CC] bg-white/70"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => setSelectedAccountId(acc.id)}
                                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                  >
                                    {acc.type === "bank" ? (
                                      <Landmark className="h-4 w-4 shrink-0 text-[#1E2822]" />
                                    ) : (
                                      <Wallet className="h-4 w-4 shrink-0 text-[#8F5318]" />
                                    )}
                                    <div className="min-w-0">
                                      <p className="truncate text-xs font-bold text-[#1E2822]">
                                        {acc.providerName}
                                      </p>
                                      <p className="truncate font-mono text-[11px] text-[#556058]">
                                        {acc.accountNumber} · {acc.accountHolder}
                                      </p>
                                    </div>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleCopyAccount(
                                        acc.id,
                                        acc.accountNumber
                                      )
                                    }
                                    aria-label={`Salin nomor ${acc.providerName}`}
                                    className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[#DFD9CC] bg-[#F5F2EB] px-2.5 text-[11px] font-semibold text-[#1E2822]"
                                  >
                                    {copiedAccId === acc.id ? (
                                      <>
                                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                                        <span>Salin</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Salin</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>

                          <div>
                            <label
                              htmlFor="proof-upload-input"
                              className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#1E2822]/30 bg-white px-3 py-3 text-xs font-semibold text-[#1E2822] hover:border-[#A86420]"
                            >
                              <Upload className="h-4 w-4 text-[#8F5318]" />
                              <span>
                                {proofCompressing
                                  ? "Memproses gambar..."
                                  : proofDataUrl
                                  ? "Ganti Foto Bukti Pembayaran"
                                  : "Unggah Bukti Transfer (JPG/PNG)"}
                              </span>
                            </label>
                            <input
                              id="proof-upload-input"
                              type="file"
                              accept="image/*"
                              onChange={(e) => void handleProofFileChange(e)}
                              className="sr-only"
                            />
                            {proofDataUrl && (
                              <div className="mt-2 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-2">
                                <img
                                  src={proofDataUrl}
                                  alt="Preview bukti transfer"
                                  className="h-12 w-12 rounded-lg object-cover"
                                />
                                <p className="flex-1 text-[11px] font-semibold text-emerald-900">
                                  Bukti pembayaran siap dikirim ke kasir
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setProofDataUrl(null)}
                                  aria-label="Hapus bukti transfer"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-800 hover:bg-emerald-100"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] p-3.5 text-xs text-[#556058]">
                          <p className="font-semibold text-[#1E2822]">
                            QRIS API ({(paymentConfig?.qrisProvider ?? "midtrans").toUpperCase()})
                          </p>
                          <p className="mt-1 leading-relaxed">
                            Biaya layanan gateway {cartSummary.qrisPercent}% (
                            {formatIDR(cartSummary.qrisFee)}) ditambahkan otomatis.
                            API key payment gateway dapat diaktifkan kapan saja oleh
                            Superadmin melalui Vercel Environment Variables.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="border-t border-[#DFD9CC] bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between text-[#556058]">
                      <span>Subtotal</span>
                      <span className="font-mono font-medium text-[#1E2822]">
                        {formatIDR(cartSummary.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#556058]">
                      <span>PB1 (10%)</span>
                      <span className="font-mono font-medium text-[#1E2822]">
                        {formatIDR(cartSummary.taxAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#556058]">
                      <span>
                        Biaya Admin (
                        {selectedPayMethod === "qris"
                          ? `QRIS ${cartSummary.qrisPercent}%`
                          : "Transfer Manual"}
                        )
                      </span>
                      <span className="font-mono font-medium text-[#1E2822]">
                        {cartSummary.paymentFee === 0
                          ? "Rp 0"
                          : formatIDR(cartSummary.paymentFee)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#DFD9CC] pt-2 text-sm font-bold text-[#1E2822]">
                      <span>Total Bayar</span>
                      <span className="font-mono text-[#8F5318]">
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
                    className="mt-3.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#A86420] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#8C5117] disabled:bg-[#DFD9CC] disabled:text-[#556058]"
                  >
                    {selectedPayMethod === "qris" ? (
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Upload className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {submitting
                        ? selectedPayMethod === "qris"
                          ? "Memproses Pembayaran QRIS..."
                          : "Mengirim Bukti Pembayaran..."
                        : selectedPayMethod === "qris"
                        ? `Bayar QRIS · ${formatIDR(cartSummary.total)}`
                        : `Kirim Bukti & Bayar · ${formatIDR(cartSummary.total)}`}
                    </span>
                  </button>
                  <p className="mt-2 text-center text-[11px] text-[#556058]">
                    {selectedPayMethod === "qris"
                      ? "Pembayaran QRIS otomatis terverifikasi dan langsung masuk ke POS & Laporan Penjualan."
                      : "Bukti transfer dikirim ke kasir POS untuk verifikasi manual."}
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Mobile QR Share Sheet */}
        <AnimatePresence>
          {qrSheetOpen && (
            <div
              className="fixed inset-0 z-40 flex items-end justify-center bg-[#1E2822]/60 md:absolute"
              role="dialog"
              aria-modal="true"
              aria-label={`QR Code Meja ${tableId}`}
              onClick={() => setQrSheetOpen(false)}
            >
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.22 }}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[88dvh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-[#F5F2EB] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-xl font-bold tracking-tight uppercase">
                      QR Meja {tableId}
                    </h2>
                    <p className="text-xs text-[#556058]">
                      Scan pakai kamera HP untuk langsung pesan dari meja ini
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQrSheetOpen(false)}
                    aria-label="Tutup modal QR"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#1E2822]"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                <TableQrCode
                  tableId={tableId}
                  zone={activeTable?.zone}
                  size={200}
                  showOpenLink={false}
                />
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Item Customization Modal (contained inside the mobile app frame) */}
        <ItemCustomizeModal
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onConfirm={addToCart}
          contained
        />
      </div>

      {/* Desktop Companion Panel (lg+ only so 768px-1023px tablets never overflow) */}
      <aside className="hidden w-[340px] shrink-0 space-y-4 lg:block">
        <div className="rounded-3xl border border-[#DFD9CC] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#8F5318] uppercase">
              Mode QR Mobile App
            </p>
            <button
              type="button"
              onClick={() => setSplashKey((prev) => prev + 1)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3 py-1.5 text-xs font-semibold text-[#1E2822] transition hover:border-[#1E2822]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Putar Intro</span>
            </button>
          </div>

          <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#1E2822] uppercase">
            Scan QR Meja {tableId}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#556058]">
            Arahkan kamera HP Anda ke QR code di bawah untuk langsung membuka
            tampilan mobile pemesanan Meja {tableId}.
          </p>

          <div className="mt-5">
            <TableQrCode
              tableId={tableId}
              zone={activeTable?.zone}
              size={210}
              showOpenLink={false}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-[#DFD9CC] bg-white p-5 shadow-xs">
          <p className="font-mono text-[11px] font-bold tracking-wider text-[#556058] uppercase">
            Ganti Preview Meja (T01 - T12)
          </p>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {Array.from({ length: 12 }, (_, idx) => {
              const code = `T${String(idx + 1).padStart(2, "0")}`;
              const isCurrent = code === tableId;
              return (
                <Link
                  key={code}
                  href={`/table/${code}`}
                  className={`flex min-h-[40px] items-center justify-center rounded-xl border font-mono text-xs font-bold transition ${
                    isCurrent
                      ? "border-[#A86420] bg-[#A86420] text-white"
                      : "border-[#DFD9CC] bg-[#F5F2EB] text-[#1E2822] hover:border-[#1E2822]"
                  }`}
                >
                  {code}
                </Link>
              );
            })}
          </div>

          <div className="mt-4 border-t border-[#DFD9CC] pt-3.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#556058] hover:text-[#1E2822]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Website Layung Coffee</span>
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
