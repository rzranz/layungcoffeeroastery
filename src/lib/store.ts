import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { MENU_CATEGORIES, MENU_ITEMS } from "@/constants/menu";
import { SIGNATURE_SPOTLIGHT, STORE_INFO } from "@/constants/landing";
import type {
  CareerApplication,
  CareerApplicationStatus,
  CareerDepartment,
  CareerEmploymentType,
  CareerJob,
  CmsStoreSettings,
  CreateCareerApplicationInput,
  CreateCareerJobInput,
  CreateEventBookingInput,
  CreateMenuItemInput,
  CreateOrderInput,
  EventBooking,
  EventBookingStatus,
  EventCateringPackage,
  EventSpaceOption,
  EventTypeOption,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  OrderSource,
  OrderStatus,
  PaymentAccount,
  PaymentConfig,
  PaymentGatewayProvider,
  PaymentMethod,
  PaymentStatus,
  ShiftAnalytics,
  TableInfo,
  TableStatus,
  TableWithOrders,
  UpdateCareerJobInput,
  UpdateEventBookingInput,
  UpdateMenuItemInput,
  UpdateOrderInput,
  UpdateTableInput,
} from "@/types";

export class StoreError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "StoreError";
    this.statusCode = statusCode;
  }
}

interface StoreData {
  orderSeq: number;
  tables: TableInfo[];
  orders: Order[];
  menuItems: MenuItem[];
  eventBookings: EventBooking[];
  eventSeq: number;
  cmsSettings: CmsStoreSettings;
  careerJobs: CareerJob[];
  careerApplications: CareerApplication[];
}

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "layung-coffee-data")
  : path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const TAX_RATE = 0.1 as const;

const DEFAULT_MENU_IMAGE =
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=900";

const VALID_MENU_TAGS: Array<MenuItem["tag"]> = [
  "Best Seller",
  "Signature",
  "Must Try",
  "New",
  null,
];

const VALID_EVENT_STATUSES: EventBookingStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "declined",
];

const VALID_EVENT_SPACES: EventSpaceOption[] = [
  "Area Lt. 1 Indoor AC",
  "Lt. 1 Semi Outdoor",
  "Lt. 2 Outdoor & Rooftop",
  "Lt. 2 Semi Outdoor",
  "Full Venue Layung",
];

const VALID_EVENT_TYPES: EventTypeOption[] = [
  "Community Gathering",
  "Corporate Meeting / WFC",
  "Intimate Wedding / Engagement",
  "Birthday / Private Party",
  "Nobar / Watch Party",
  "Workshop / Cupping",
];

const VALID_CATERING_PACKAGES: EventCateringPackage[] = [
  "Coffee Break",
  "Coffee + Pastry",
  "Full Meal & Coffee",
  "Custom / Diskusi",
];

const VALID_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["preparing", "ready", "completed", "cancelled"],
  preparing: ["ready", "completed", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

function createInitialTables(): TableInfo[] {
  return [
    { id: "T01", tableNumber: "T01", zone: "Indoor", capacity: 2, status: "available", activeOrderIds: [] },
    { id: "T02", tableNumber: "T02", zone: "Indoor", capacity: 2, status: "available", activeOrderIds: [] },
    { id: "T03", tableNumber: "T03", zone: "Indoor", capacity: 4, status: "available", activeOrderIds: [] },
    { id: "T04", tableNumber: "T04", zone: "Indoor", capacity: 4, status: "available", activeOrderIds: [] },
    { id: "T05", tableNumber: "T05", zone: "Indoor", capacity: 4, status: "available", activeOrderIds: [] },
    { id: "T06", tableNumber: "T06", zone: "Indoor", capacity: 4, status: "available", activeOrderIds: [] },
    { id: "T07", tableNumber: "T07", zone: "Bar", capacity: 2, status: "available", activeOrderIds: [] },
    { id: "T08", tableNumber: "T08", zone: "Bar", capacity: 2, status: "available", activeOrderIds: [] },
    { id: "T09", tableNumber: "T09", zone: "Bar", capacity: 2, status: "available", activeOrderIds: [] },
    { id: "T10", tableNumber: "T10", zone: "Outdoor", capacity: 4, status: "available", activeOrderIds: [] },
    { id: "T11", tableNumber: "T11", zone: "Outdoor", capacity: 4, status: "available", activeOrderIds: [] },
    { id: "T12", tableNumber: "T12", zone: "Outdoor", capacity: 6, status: "available", activeOrderIds: [] },
  ];
}

function createDefaultPaymentConfig(): PaymentConfig {
  return {
    qrisApiEnabled: true,
    qrisProvider: "midtrans",
    qrisAdminFeePercent: 0.7,
    manualTransferEnabled: true,
    manualAdminFee: 0,
    accounts: [
      {
        id: "acc_bca",
        type: "bank",
        providerName: "Bank BCA",
        accountNumber: "7750-8812-49",
        accountHolder: "Layung Coffee Roastery",
        active: true,
      },
      {
        id: "acc_mandiri",
        type: "bank",
        providerName: "Bank Mandiri",
        accountNumber: "131-00-2204891-5",
        accountHolder: "Layung Coffee Roastery",
        active: true,
      },
      {
        id: "acc_gopay",
        type: "ewallet",
        providerName: "GoPay",
        accountNumber: "0812-2040-8812",
        accountHolder: "Layung Coffee Roastery",
        active: true,
      },
      {
        id: "acc_dana",
        type: "ewallet",
        providerName: "DANA",
        accountNumber: "0812-2040-8812",
        accountHolder: "Layung Coffee Roastery",
        active: true,
      },
    ],
  };
}

function createInitialCmsSettings(): CmsStoreSettings {
  return {
    brandFullName: STORE_INFO.brandFullName,
    address: STORE_INFO.address,
    hours: STORE_INFO.hours,
    hoursShort: STORE_INFO.hoursShort,
    isOpenNow: true,
    announcementText: "",
    spotlightTitle: SIGNATURE_SPOTLIGHT.title,
    spotlightDescription: SIGNATURE_SPOTLIGHT.description,
    spotlightPrice: SIGNATURE_SPOTLIGHT.price,
    instagramHandle: STORE_INFO.instagramHandle,
    whatsappUrl: STORE_INFO.whatsappUrl,
    paymentConfig: createDefaultPaymentConfig(),
    updatedAt: new Date().toISOString(),
  };
}

function createInitialCareerJobs(): CareerJob[] {
  const now = new Date().toISOString();
  return [
    {
      id: "job_barista_ft",
      title: "Barista Full-Time",
      department: "Bar & Coffee",
      employmentType: "Full-Time",
      location: "Arcamanik, Bandung",
      urgent: true,
      isOpen: true,
      summary:
        "Meracik espresso, manual brew, dan signature drink Layung dengan konsistensi rasa serta keramahan pelayanan harian.",
      responsibilities: [
        "Menyiapkan pesanan kopi & non-kopi sesuai resep dan standar bar Layung.",
        "Menjaga kebersihan mesin espresso, grinder, dan area bar sepanjang shift.",
        "Menyambut tamu dengan ramah dan membantu rekomendasi menu.",
      ],
      requirements: [
        "Memiliki minat kuat di dunia kopi (pengalaman barista menjadi nilai tambah).",
        "Komunikatif, rapi, jujur, dan siap bekerja dalam sistem shift.",
        "Domisili Bandung Timur / Arcamanik dan sekitarnya diutamakan.",
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "job_barista_pt",
      title: "Barista Part-Time / Weekend",
      department: "Bar & Coffee",
      employmentType: "Part-Time",
      location: "Arcamanik, Bandung",
      urgent: true,
      isOpen: true,
      summary:
        "Cocok untuk mahasiswa atau pekerja fleksibel yang siap mendukung operasional bar di jam ramai dan akhir pekan.",
      responsibilities: [
        "Membantu operasional bar, penyajian minuman, dan penerimaan pesanan.",
        "Menjaga kerapian area duduk indoor, semi-outdoor, dan rooftop.",
        "Bekerja sama dengan tim shift saat puncak kunjungan akhir pekan.",
      ],
      requirements: [
        "Bersedia mengambil shift sore atau akhir pekan (Sabtu/Minggu).",
        "Cepat belajar, sigap, dan nyaman melayani pelanggan secara langsung.",
        "Pelatihan dasar penyeduhan kopi disediakan oleh tim Layung.",
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "job_kitchen_crew",
      title: "Kitchen & Pastry Crew",
      department: "Kitchen & Pastry",
      employmentType: "Full-Time",
      location: "Arcamanik, Bandung",
      urgent: false,
      isOpen: true,
      summary:
        "Menyiapkan hidangan pendamping kopi, pastry, serta paket catering untuk kebutuhan event dan gathering di Layung.",
      responsibilities: [
        "Mempersiapkan bahan, plating, dan menjaga kesegaran pastry & makanan harian.",
        "Menjaga standar higienitas dapur serta pencatatan stok bahan baku.",
        "Mendukung persiapan konsumsi saat ada reservasi acara komunitas/kantor.",
      ],
      requirements: [
        "Terbiasa bekerja di dapur kafe/bakery minimal 6 bulan diutamakan.",
        "Teliti terhadap kebersihan, rasa, dan kecepatan penyajian.",
        "Siap bekerja dalam tim dan sistem shift.",
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function createInitialStore(): StoreData {
  return {
    orderSeq: 0,
    tables: createInitialTables(),
    orders: [],
    menuItems: MENU_ITEMS.map((item) => ({ ...item })),
    eventBookings: [],
    eventSeq: 0,
    cmsSettings: createInitialCmsSettings(),
    careerJobs: createInitialCareerJobs(),
    careerApplications: [],
  };
}

function ensureStoreFile(): StoreData {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const defaultCms = createInitialCmsSettings();
    const needsMigration =
      !Array.isArray(parsed.menuItems) ||
      !Array.isArray(parsed.eventBookings) ||
      typeof parsed.eventSeq !== "number" ||
      !parsed.cmsSettings ||
      typeof parsed.cmsSettings !== "object";

    const normalized: StoreData = {
      orderSeq: typeof parsed.orderSeq === "number" ? parsed.orderSeq : 0,
      tables:
        Array.isArray(parsed.tables) && parsed.tables.length === 12
          ? parsed.tables
          : createInitialTables(),
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      menuItems: Array.isArray(parsed.menuItems)
        ? parsed.menuItems
        : MENU_ITEMS.map((item) => ({ ...item })),
      eventBookings: Array.isArray(parsed.eventBookings)
        ? parsed.eventBookings
        : [],
      eventSeq: typeof parsed.eventSeq === "number" ? parsed.eventSeq : 0,
      cmsSettings:
        parsed.cmsSettings && typeof parsed.cmsSettings === "object"
          ? {
              ...defaultCms,
              ...parsed.cmsSettings,
              paymentConfig:
                parsed.cmsSettings.paymentConfig &&
                typeof parsed.cmsSettings.paymentConfig === "object"
                  ? {
                      ...defaultCms.paymentConfig,
                      ...parsed.cmsSettings.paymentConfig,
                      accounts: Array.isArray(
                        parsed.cmsSettings.paymentConfig.accounts
                      )
                        ? parsed.cmsSettings.paymentConfig.accounts
                        : defaultCms.paymentConfig.accounts,
                    }
                  : defaultCms.paymentConfig,
            }
          : defaultCms,
      careerJobs: Array.isArray(parsed.careerJobs)
        ? parsed.careerJobs
        : createInitialCareerJobs(),
      careerApplications: Array.isArray(parsed.careerApplications)
        ? parsed.careerApplications
        : [],
    };

    if (needsMigration) {
      fs.writeFileSync(STORE_PATH, JSON.stringify(normalized, null, 2), "utf-8");
    }

    return normalized;
  } catch {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
}

function writeStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function syncTableState(store: StoreData, tableId: string | null): void {
  if (!tableId) return;
  const table = store.tables.find((t) => t.id === tableId);
  if (!table) return;

  table.activeOrderIds = table.activeOrderIds.filter((orderId) => {
    const ord = store.orders.find((o) => o.id === orderId);
    return ord !== undefined && ord.status !== "cancelled";
  });

  if (table.activeOrderIds.length === 0) {
    table.status = "available";
  } else if (table.status === "available") {
    table.status = "occupied";
  }
}

export interface MenuFilters {
  category?: MenuCategory | "All";
  search?: string;
  available?: boolean;
}

export function getMenu(filters?: MenuFilters): MenuItem[] {
  const store = ensureStoreFile();
  let result = [...store.menuItems];

  if (filters?.category && filters.category !== "All") {
    result = result.filter((item) => item.category === filters.category);
  }

  if (typeof filters?.available === "boolean") {
    result = result.filter((item) => item.available === filters.available);
  }

  if (filters?.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }

  return result;
}

export interface OrderFilters {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  tableId?: string;
  source?: OrderSource;
}

export function getOrders(filters?: OrderFilters): Order[] {
  const store = ensureStoreFile();
  let orders = [...store.orders];

  if (filters?.status) {
    orders = orders.filter((o) => o.status === filters.status);
  }
  if (filters?.paymentStatus) {
    orders = orders.filter((o) => o.paymentStatus === filters.paymentStatus);
  }
  if (filters?.tableId) {
    orders = orders.filter((o) => o.tableId === filters.tableId);
  }
  if (filters?.source) {
    orders = orders.filter((o) => o.source === filters.source);
  }

  return orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createOrder(input: CreateOrderInput): Order {
  const store = ensureStoreFile();

  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new StoreError(400, "Pesanan harus memiliki minimal satu item menu.");
  }

  const validSources: OrderSource[] = ["table_qr", "pos_dine_in", "pos_takeaway"];
  if (!validSources.includes(input.source)) {
    throw new StoreError(400, "Sumber pesanan tidak valid.");
  }

  let table: TableInfo | null = null;
  if (input.source === "table_qr" || input.source === "pos_dine_in") {
    if (!input.tableId) {
      throw new StoreError(400, "Nomor meja wajib dipilih untuk pesanan dine-in.");
    }
    const found = store.tables.find(
      (t) => t.id.toUpperCase() === input.tableId!.toUpperCase()
    );
    if (!found) {
      throw new StoreError(404, `Meja ${input.tableId} tidak ditemukan.`);
    }
    table = found;
  }

  const orderItems: OrderItem[] = input.items.map((itemInput) => {
    const menuItem = store.menuItems.find((m) => m.id === itemInput.menuItemId);
    if (!menuItem) {
      throw new StoreError(404, `Menu ${itemInput.menuItemId} tidak ditemukan.`);
    }
    if (!menuItem.available) {
      throw new StoreError(400, `Menu ${menuItem.name} sedang tidak tersedia.`);
    }
    const qty = Math.floor(Number(itemInput.quantity));
    if (!Number.isFinite(qty) || qty < 1) {
      throw new StoreError(400, `Jumlah untuk ${menuItem.name} minimal 1.`);
    }

    const useExtraShot = Boolean(
      menuItem.customizable && itemInput.modifiers?.extraShot
    );
    const extraShotCost = useExtraShot ? menuItem.extraShotPrice : 0;
    const lineTotal = (menuItem.price + extraShotCost) * qty;

    return {
      menuItemId: menuItem.id,
      name: menuItem.name,
      unitPrice: menuItem.price,
      extraShotPrice: extraShotCost,
      quantity: qty,
      modifiers: itemInput.modifiers
        ? {
            temp: menuItem.customizable ? itemInput.modifiers.temp : undefined,
            sugar: menuItem.customizable ? itemInput.modifiers.sugar : undefined,
            extraShot: useExtraShot ? true : undefined,
            notes: itemInput.modifiers.notes?.trim() || undefined,
          }
        : undefined,
      lineTotal,
    };
  });

  const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const taxAmount = Math.round(subtotal * TAX_RATE);
  const baseTotal = subtotal + taxAmount;

  const payCfg = store.cmsSettings.paymentConfig ?? createDefaultPaymentConfig();
  let paymentFee = 0;
  if (input.source === "table_qr" && input.paymentMethod === "qris") {
    paymentFee = Math.round(baseTotal * (payCfg.qrisAdminFeePercent / 100));
  } else if (input.paymentMethod === "manual_transfer") {
    paymentFee = Math.max(0, Math.round(payCfg.manualAdminFee));
  }
  const total = baseTotal + paymentFee;

  const now = new Date().toISOString();
  const isPaid = input.paymentStatus === "paid";
  const isPendingVerification =
    input.paymentStatus === "pending_verification" ||
    (input.paymentMethod === "manual_transfer" && Boolean(input.paymentProofDataUrl));

  let paymentMethod: PaymentMethod | null = input.paymentMethod ?? null;
  let amountPaid: number | null = null;
  let changeAmount: number | null = null;
  let paidAt: string | null = null;

  if (isPaid) {
    const validMethods: PaymentMethod[] = ["cash", "qris", "card", "manual_transfer"];
    if (!input.paymentMethod || !validMethods.includes(input.paymentMethod)) {
      throw new StoreError(400, "Metode pembayaran wajib dipilih untuk pesanan lunas.");
    }
    paymentMethod = input.paymentMethod;
    if (paymentMethod === "cash") {
      const cashGiven = Number(input.amountPaid);
      if (!Number.isFinite(cashGiven) || cashGiven < total) {
        throw new StoreError(
          400,
          `Nominal tunai kurang dari total tagihan (${total}).`
        );
      }
      amountPaid = cashGiven;
      changeAmount = cashGiven - total;
    } else {
      amountPaid = total;
      changeAmount = 0;
    }
    paidAt = now;
  }

  const paymentProofDataUrl =
    typeof input.paymentProofDataUrl === "string" &&
    input.paymentProofDataUrl.startsWith("data:image/")
      ? input.paymentProofDataUrl.slice(0, 600_000)
      : null;

  store.orderSeq += 1;
  const orderNumber = `LYG-${String(store.orderSeq).padStart(4, "0")}`;

  const order: Order = {
    id: `ord_${crypto.randomUUID().slice(0, 8)}`,
    orderNumber,
    source: input.source,
    tableId: table ? table.id : null,
    tableNumber: table ? table.tableNumber : null,
    customerName: input.customerName?.trim() || (table ? `Tamu ${table.tableNumber}` : "Tamu Takeaway"),
    items: orderItems,
    subtotal,
    taxRate: TAX_RATE,
    taxAmount,
    paymentFee,
    total,
    status: "pending",
    paymentStatus: isPaid
      ? "paid"
      : isPendingVerification
      ? "pending_verification"
      : "unpaid",
    paymentMethod,
    paymentChannel: input.paymentChannel?.trim() || null,
    paymentProofDataUrl,
    paymentRejectionReason: null,
    amountPaid,
    changeAmount,
    createdAt: now,
    updatedAt: now,
    paidAt,
  };

  store.orders.push(order);

  if (table) {
    table.status = "occupied";
    if (!table.activeOrderIds.includes(order.id)) {
      table.activeOrderIds.push(order.id);
    }
  }

  writeStore(store);
  return order;
}

export function updateOrder(id: string, patch: UpdateOrderInput): Order {
  const store = ensureStoreFile();
  const order = store.orders.find((o) => o.id === id);

  if (!order) {
    throw new StoreError(404, `Pesanan ${id} tidak ditemukan.`);
  }

  const now = new Date().toISOString();

  if (patch.status && patch.status !== order.status) {
    const allowed = VALID_STATUS_TRANSITIONS[order.status];
    if (!allowed.includes(patch.status)) {
      throw new StoreError(
        400,
        `Status pesanan tidak dapat diubah dari ${order.status} ke ${patch.status}.`
      );
    }
    order.status = patch.status;
  }

  if (patch.paymentStatus === "paid" && order.paymentStatus !== "paid") {
    if (order.status === "cancelled") {
      throw new StoreError(400, "Pesanan yang sudah dibatalkan tidak dapat dibayar.");
    }
    const validMethods: PaymentMethod[] = ["cash", "qris", "card", "manual_transfer"];
    const resolvedMethod = patch.paymentMethod ?? order.paymentMethod;
    if (!resolvedMethod || !validMethods.includes(resolvedMethod)) {
      throw new StoreError(400, "Metode pembayaran wajib dipilih.");
    }

    if (resolvedMethod === "cash") {
      const cashGiven = Number(patch.amountPaid);
      if (!Number.isFinite(cashGiven) || cashGiven < order.total) {
        throw new StoreError(
          400,
          `Nominal tunai kurang dari total tagihan (${order.total}).`
        );
      }
      order.amountPaid = cashGiven;
      order.changeAmount = cashGiven - order.total;
    } else {
      order.amountPaid = order.total;
      order.changeAmount = 0;
    }

    order.paymentStatus = "paid";
    order.paymentMethod = resolvedMethod;
    order.paymentRejectionReason = null;
    order.paidAt = now;
  } else if (patch.paymentStatus === "rejected") {
    order.paymentStatus = "rejected";
    order.paymentRejectionReason =
      patch.paymentRejectionReason?.trim() ||
      "Bukti transfer belum sesuai. Silakan unggah ulang bukti pembayaran.";
  } else if (patch.paymentStatus === "pending_verification") {
    order.paymentStatus = "pending_verification";
    order.paymentRejectionReason = null;
    if (patch.paymentMethod) {
      order.paymentMethod = patch.paymentMethod;
    }
    if (patch.paymentChannel !== undefined) {
      order.paymentChannel = patch.paymentChannel?.trim() || null;
    }
    if (
      typeof patch.paymentProofDataUrl === "string" &&
      patch.paymentProofDataUrl.startsWith("data:image/")
    ) {
      order.paymentProofDataUrl = patch.paymentProofDataUrl.slice(0, 600_000);
    }
  }

  order.updatedAt = now;

  if (order.tableId) {
    syncTableState(store, order.tableId);
  }

  writeStore(store);
  return order;
}

export function getTables(): TableWithOrders[] {
  const store = ensureStoreFile();

  return store.tables.map((table) => {
    const activeOrders = table.activeOrderIds
      .map((orderId) => store.orders.find((o) => o.id === orderId))
      .filter((o): o is Order => o !== undefined && o.status !== "cancelled")
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    const unpaidOrders = activeOrders.filter((o) => o.paymentStatus === "unpaid");
    const unpaidTotal = unpaidOrders.reduce((sum, o) => sum + o.total, 0);
    const totalActiveAmount = activeOrders.reduce((sum, o) => sum + o.total, 0);

    return {
      ...table,
      activeOrders,
      activeOrderCount: activeOrders.length,
      unpaidOrderCount: unpaidOrders.length,
      unpaidTotal,
      totalActiveAmount,
    };
  });
}

export function updateTable(id: string, patch: UpdateTableInput): TableWithOrders {
  const store = ensureStoreFile();
  const table = store.tables.find(
    (t) => t.id.toUpperCase() === id.toUpperCase()
  );

  if (!table) {
    throw new StoreError(404, `Meja ${id} tidak ditemukan.`);
  }

  const now = new Date().toISOString();

  const getActiveOrdersForTable = () =>
    table.activeOrderIds
      .map((orderId) => store.orders.find((o) => o.id === orderId))
      .filter((o): o is Order => o !== undefined && o.status !== "cancelled");

  if (patch.action === "settle_bill") {
    const activeOrders = getActiveOrdersForTable();
    const unpaidOrders = activeOrders.filter((o) => o.paymentStatus === "unpaid");

    if (unpaidOrders.length === 0) {
      throw new StoreError(400, "Tidak ada tagihan belum lunas pada meja ini.");
    }

    const validMethods: PaymentMethod[] = ["cash", "qris", "card"];
    if (!patch.paymentMethod || !validMethods.includes(patch.paymentMethod)) {
      throw new StoreError(400, "Metode pembayaran wajib dipilih.");
    }

    const unpaidTotal = unpaidOrders.reduce((sum, o) => sum + o.total, 0);

    if (patch.paymentMethod === "cash") {
      const cashGiven = Number(patch.amountPaid);
      if (!Number.isFinite(cashGiven) || cashGiven < unpaidTotal) {
        throw new StoreError(
          400,
          `Nominal tunai kurang dari total tagihan meja (${unpaidTotal}).`
        );
      }
      const totalChange = cashGiven - unpaidTotal;
      unpaidOrders.forEach((ord, idx) => {
        ord.paymentStatus = "paid";
        ord.paymentMethod = "cash";
        ord.amountPaid = idx === 0 ? ord.total + totalChange : ord.total;
        ord.changeAmount = idx === 0 ? totalChange : 0;
        ord.paidAt = now;
        ord.updatedAt = now;
      });
    } else {
      unpaidOrders.forEach((ord) => {
        ord.paymentStatus = "paid";
        ord.paymentMethod = patch.paymentMethod!;
        ord.amountPaid = ord.total;
        ord.changeAmount = 0;
        ord.paidAt = now;
        ord.updatedAt = now;
      });
    }

    table.status = "billing";
  } else if (patch.action === "clear_table") {
    const activeOrders = getActiveOrdersForTable();
    const hasUnpaid = activeOrders.some((o) => o.paymentStatus === "unpaid");

    if (hasUnpaid) {
      throw new StoreError(
        409,
        "Meja tidak dapat dikosongkan karena masih ada pesanan yang belum dibayar."
      );
    }

    table.activeOrderIds = [];
    table.status = "available";
  } else if (patch.status) {
    const validStatuses: TableStatus[] = ["available", "occupied", "billing"];
    if (!validStatuses.includes(patch.status)) {
      throw new StoreError(400, "Status meja tidak valid.");
    }

    if (patch.status === "available") {
      const activeOrders = getActiveOrdersForTable();
      const hasUnpaid = activeOrders.some((o) => o.paymentStatus === "unpaid");
      if (hasUnpaid) {
        throw new StoreError(
          409,
          "Meja tidak dapat diubah menjadi tersedia karena masih ada tagihan belum dibayar."
        );
      }
      table.activeOrderIds = [];
    }

    table.status = patch.status;
  } else {
    throw new StoreError(400, "Permintaan pembaruan meja tidak lengkap.");
  }

  writeStore(store);
  const updated = getTables().find((t) => t.id === table.id);
  return updated!;
}

export function getAnalytics(): ShiftAnalytics {
  const store = ensureStoreFile();
  const nonCancelled = store.orders.filter((o) => o.status !== "cancelled");
  const paidOrdersList = nonCancelled.filter((o) => o.paymentStatus === "paid");
  const unpaidOrdersList = nonCancelled.filter((o) => o.paymentStatus === "unpaid");
  const activeOrdersList = nonCancelled.filter(
    (o) => o.status === "pending" || o.status === "preparing" || o.status === "ready"
  );
  const completedOrdersList = nonCancelled.filter((o) => o.status === "completed");
  const cancelledOrdersList = store.orders.filter((o) => o.status === "cancelled");

  const totalRevenue = paidOrdersList.reduce((sum, o) => sum + o.total, 0);
  const averageOrderValue =
    paidOrdersList.length > 0
      ? Math.round(totalRevenue / paidOrdersList.length)
      : 0;

  const revenueByPaymentMethod: Record<PaymentMethod, number> = {
    cash: 0,
    qris: 0,
    card: 0,
    manual_transfer: 0,
  };

  for (const ord of paidOrdersList) {
    if (ord.paymentMethod) {
      revenueByPaymentMethod[ord.paymentMethod] += ord.total;
    }
  }

  const ordersBySource: Record<OrderSource, number> = {
    table_qr: 0,
    pos_dine_in: 0,
    pos_takeaway: 0,
  };

  for (const ord of nonCancelled) {
    ordersBySource[ord.source] += 1;
  }

  const itemMap = new Map<
    string,
    { menuItemId: string; name: string; quantity: number; revenue: number }
  >();

  for (const ord of nonCancelled) {
    for (const item of ord.items) {
      const existing = itemMap.get(item.menuItemId);
      if (existing) {
        existing.quantity += item.quantity;
        existing.revenue += item.lineTotal;
      } else {
        itemMap.set(item.menuItemId, {
          menuItemId: item.menuItemId,
          name: item.name,
          quantity: item.quantity,
          revenue: item.lineTotal,
        });
      }
    }
  }

  const topItems = Array.from(itemMap.values())
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue)
    .slice(0, 6);

  const occupiedTables = store.tables.filter((t) => t.status !== "available").length;

  return {
    totalRevenue,
    totalOrders: store.orders.length,
    paidOrders: paidOrdersList.length,
    unpaidOrders: unpaidOrdersList.length,
    activeOrders: activeOrdersList.length,
    completedOrders: completedOrdersList.length,
    cancelledOrders: cancelledOrdersList.length,
    averageOrderValue,
    revenueByPaymentMethod,
    ordersBySource,
    topItems,
    occupiedTables,
    totalTables: store.tables.length,
    generatedAt: new Date().toISOString(),
  };
}

export function createMenuItem(input: CreateMenuItemInput): MenuItem {
  const store = ensureStoreFile();

  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (!name) {
    throw new StoreError(400, "Nama menu wajib diisi.");
  }

  if (!MENU_CATEGORIES.includes(input.category)) {
    throw new StoreError(400, "Kategori menu tidak valid.");
  }

  const price = Number(input.price);
  if (!Number.isFinite(price) || price < 0) {
    throw new StoreError(400, "Harga menu harus berupa angka minimal 0.");
  }

  const tag = input.tag === undefined ? null : input.tag;
  if (!VALID_MENU_TAGS.includes(tag)) {
    throw new StoreError(400, "Tag menu tidak valid.");
  }

  const customizable = Boolean(input.customizable);
  const rawExtraShot =
    input.extraShotPrice !== undefined ? Number(input.extraShotPrice) : customizable ? 6000 : 0;
  if (!Number.isFinite(rawExtraShot) || rawExtraShot < 0) {
    throw new StoreError(400, "Harga extra shot tidak valid.");
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const id = `menu-${slug || "item"}-${crypto.randomUUID().slice(0, 6)}`;

  const item: MenuItem = {
    id,
    name,
    category: input.category,
    description: typeof input.description === "string" ? input.description.trim() : "",
    price: Math.round(price),
    image:
      typeof input.image === "string" && input.image.trim().length > 0
        ? input.image.trim()
        : DEFAULT_MENU_IMAGE,
    tag,
    available: input.available !== undefined ? Boolean(input.available) : true,
    customizable,
    extraShotPrice: customizable ? Math.round(rawExtraShot) : 0,
  };

  store.menuItems.push(item);
  writeStore(store);
  return item;
}

export function updateMenuItem(id: string, patch: UpdateMenuItemInput): MenuItem {
  const store = ensureStoreFile();
  const item = store.menuItems.find((m) => m.id === id);

  if (!item) {
    throw new StoreError(404, `Menu ${id} tidak ditemukan.`);
  }

  if (patch.name !== undefined) {
    const trimmed = typeof patch.name === "string" ? patch.name.trim() : "";
    if (!trimmed) {
      throw new StoreError(400, "Nama menu tidak boleh kosong.");
    }
    item.name = trimmed;
  }

  if (patch.category !== undefined) {
    if (!MENU_CATEGORIES.includes(patch.category)) {
      throw new StoreError(400, "Kategori menu tidak valid.");
    }
    item.category = patch.category;
  }

  if (patch.description !== undefined) {
    item.description =
      typeof patch.description === "string" ? patch.description.trim() : "";
  }

  if (patch.price !== undefined) {
    const price = Number(patch.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new StoreError(400, "Harga menu harus berupa angka minimal 0.");
    }
    item.price = Math.round(price);
  }

  if (patch.image !== undefined) {
    const img = typeof patch.image === "string" ? patch.image.trim() : "";
    item.image = img || DEFAULT_MENU_IMAGE;
  }

  if (patch.tag !== undefined) {
    if (!VALID_MENU_TAGS.includes(patch.tag)) {
      throw new StoreError(400, "Tag menu tidak valid.");
    }
    item.tag = patch.tag;
  }

  if (patch.available !== undefined) {
    item.available = Boolean(patch.available);
  }

  if (patch.customizable !== undefined) {
    item.customizable = Boolean(patch.customizable);
    if (!item.customizable) {
      item.extraShotPrice = 0;
    }
  }

  if (patch.extraShotPrice !== undefined) {
    const extraShot = Number(patch.extraShotPrice);
    if (!Number.isFinite(extraShot) || extraShot < 0) {
      throw new StoreError(400, "Harga extra shot tidak valid.");
    }
    item.extraShotPrice = item.customizable ? Math.round(extraShot) : 0;
  }

  writeStore(store);
  return { ...item };
}

export function deleteMenuItem(id: string): { deletedId: string } {
  const store = ensureStoreFile();
  const idx = store.menuItems.findIndex((m) => m.id === id);

  if (idx === -1) {
    throw new StoreError(404, `Menu ${id} tidak ditemukan.`);
  }

  store.menuItems.splice(idx, 1);
  writeStore(store);
  return { deletedId: id };
}

export function getEventBookings(filters?: { status?: string }): EventBooking[] {
  const store = ensureStoreFile();
  let bookings = [...store.eventBookings];

  if (filters?.status && filters.status !== "all") {
    bookings = bookings.filter((b) => b.status === filters.status);
  }

  return bookings.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createEventBooking(input: CreateEventBookingInput): EventBooking {
  const store = ensureStoreFile();

  const picName = typeof input.picName === "string" ? input.picName.trim() : "";
  if (!picName) {
    throw new StoreError(400, "Nama PIC wajib diisi.");
  }

  const organizationName =
    typeof input.organizationName === "string" ? input.organizationName.trim() : "";
  if (!organizationName) {
    throw new StoreError(400, "Nama organisasi / komunitas wajib diisi.");
  }

  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  if (!phone) {
    throw new StoreError(400, "Nomor telepon / WhatsApp wajib diisi.");
  }

  const eventDate = typeof input.eventDate === "string" ? input.eventDate.trim() : "";
  if (!eventDate) {
    throw new StoreError(400, "Tanggal event wajib diisi.");
  }

  const guestCount = Math.floor(Number(input.guestCount));
  if (!Number.isFinite(guestCount) || guestCount < 5) {
    throw new StoreError(400, "Jumlah tamu minimal 5 orang.");
  }

  const eventType: EventTypeOption =
    input.eventType && VALID_EVENT_TYPES.includes(input.eventType)
      ? input.eventType
      : input.eventType
      ? (() => {
          throw new StoreError(400, "Jenis event tidak valid.");
        })()
      : "Community Gathering";

  const preferredSpace: EventSpaceOption =
    input.preferredSpace && VALID_EVENT_SPACES.includes(input.preferredSpace)
      ? input.preferredSpace
      : input.preferredSpace
      ? (() => {
          throw new StoreError(400, "Pilihan area event tidak valid.");
        })()
      : "Area Lt. 1 Indoor AC";

  const cateringPackage: EventCateringPackage =
    input.cateringPackage && VALID_CATERING_PACKAGES.includes(input.cateringPackage)
      ? input.cateringPackage
      : input.cateringPackage
      ? (() => {
          throw new StoreError(400, "Pilihan paket catering tidak valid.");
        })()
      : "Custom / Diskusi";

  const durationHours =
    input.durationHours !== undefined ? Number(input.durationHours) : 3;
  if (!Number.isFinite(durationHours) || durationHours < 1) {
    throw new StoreError(400, "Durasi event minimal 1 jam.");
  }

  const now = new Date().toISOString();
  store.eventSeq += 1;
  const bookingCode = `#EVT-${String(store.eventSeq).padStart(3, "0")}`;

  const booking: EventBooking = {
    id: `evt_${crypto.randomUUID().slice(0, 8)}`,
    bookingCode,
    picName,
    organizationName,
    phone,
    email: typeof input.email === "string" ? input.email.trim() : "",
    eventType,
    eventDate,
    startTime:
      typeof input.startTime === "string" && input.startTime.trim().length > 0
        ? input.startTime.trim()
        : "09:00",
    durationHours: Math.round(durationHours),
    guestCount,
    preferredSpace,
    cateringPackage,
    notes: typeof input.notes === "string" ? input.notes.trim() : "",
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  store.eventBookings.push(booking);
  writeStore(store);
  return booking;
}

export function updateEventBooking(
  id: string,
  patch: UpdateEventBookingInput
): EventBooking {
  const store = ensureStoreFile();
  const booking = store.eventBookings.find((b) => b.id === id);

  if (!booking) {
    throw new StoreError(404, `Booking event ${id} tidak ditemukan.`);
  }

  if (patch.status !== undefined) {
    if (!VALID_EVENT_STATUSES.includes(patch.status)) {
      throw new StoreError(400, "Status booking event tidak valid.");
    }
    booking.status = patch.status;
  }

  if (patch.notes !== undefined) {
    booking.notes = typeof patch.notes === "string" ? patch.notes.trim() : "";
  }

  if (patch.preferredSpace !== undefined) {
    if (!VALID_EVENT_SPACES.includes(patch.preferredSpace)) {
      throw new StoreError(400, "Pilihan area event tidak valid.");
    }
    booking.preferredSpace = patch.preferredSpace;
  }

  if (patch.cateringPackage !== undefined) {
    if (!VALID_CATERING_PACKAGES.includes(patch.cateringPackage)) {
      throw new StoreError(400, "Pilihan paket catering tidak valid.");
    }
    booking.cateringPackage = patch.cateringPackage;
  }

  if (patch.eventDate !== undefined) {
    const trimmedDate =
      typeof patch.eventDate === "string" ? patch.eventDate.trim() : "";
    if (!trimmedDate) {
      throw new StoreError(400, "Tanggal event tidak boleh kosong.");
    }
    booking.eventDate = trimmedDate;
  }

  if (patch.startTime !== undefined) {
    const trimmedTime =
      typeof patch.startTime === "string" ? patch.startTime.trim() : "";
    if (trimmedTime) {
      booking.startTime = trimmedTime;
    }
  }

  if (patch.durationHours !== undefined) {
    const duration = Number(patch.durationHours);
    if (!Number.isFinite(duration) || duration < 1) {
      throw new StoreError(400, "Durasi event minimal 1 jam.");
    }
    booking.durationHours = Math.round(duration);
  }

  if (patch.guestCount !== undefined) {
    const guests = Math.floor(Number(patch.guestCount));
    if (!Number.isFinite(guests) || guests < 5) {
      throw new StoreError(400, "Jumlah tamu minimal 5 orang.");
    }
    booking.guestCount = guests;
  }

  booking.updatedAt = new Date().toISOString();
  writeStore(store);
  return { ...booking };
}

export function getCmsSettings(): CmsStoreSettings {
  const store = ensureStoreFile();
  return { ...store.cmsSettings };
}

export function updateCmsSettings(
  patch: Partial<CmsStoreSettings>
): CmsStoreSettings {
  const store = ensureStoreFile();
  const current = store.cmsSettings;

  if (patch.spotlightPrice !== undefined) {
    const price = Number(patch.spotlightPrice);
    if (!Number.isFinite(price) || price < 0) {
      throw new StoreError(400, "Harga spotlight harus berupa angka minimal 0.");
    }
    current.spotlightPrice = Math.round(price);
  }

  if (typeof patch.brandFullName === "string") {
    const val = patch.brandFullName.trim();
    if (!val) throw new StoreError(400, "Nama brand tidak boleh kosong.");
    current.brandFullName = val;
  }

  if (typeof patch.address === "string") {
    current.address = patch.address.trim();
  }

  if (typeof patch.hours === "string") {
    current.hours = patch.hours.trim();
  }

  if (typeof patch.hoursShort === "string") {
    current.hoursShort = patch.hoursShort.trim();
  }

  if (typeof patch.isOpenNow === "boolean") {
    current.isOpenNow = patch.isOpenNow;
  }

  if (typeof patch.announcementText === "string") {
    current.announcementText = patch.announcementText.trim();
  }

  if (typeof patch.spotlightTitle === "string") {
    current.spotlightTitle = patch.spotlightTitle.trim();
  }

  if (typeof patch.spotlightDescription === "string") {
    current.spotlightDescription = patch.spotlightDescription.trim();
  }

  if (typeof patch.instagramHandle === "string") {
    current.instagramHandle = patch.instagramHandle.trim();
  }

  if (typeof patch.whatsappUrl === "string") {
    current.whatsappUrl = patch.whatsappUrl.trim();
  }

  if (patch.paymentConfig && typeof patch.paymentConfig === "object") {
    const nextCfg = patch.paymentConfig;
    const validProviders: PaymentGatewayProvider[] = [
      "midtrans",
      "xendit",
      "tripay",
      "manual_preview",
    ];
    const currentPay = current.paymentConfig ?? createDefaultPaymentConfig();

    const sanitizedAccounts: PaymentAccount[] = Array.isArray(nextCfg.accounts)
      ? nextCfg.accounts
          .filter(
            (acc): acc is PaymentAccount =>
              Boolean(acc) &&
              typeof acc.providerName === "string" &&
              typeof acc.accountNumber === "string"
          )
          .map((acc, idx) => ({
            id: acc.id?.trim() || `acc_${idx + 1}`,
            type: acc.type === "ewallet" ? "ewallet" : "bank",
            providerName: acc.providerName.trim(),
            accountNumber: acc.accountNumber.trim(),
            accountHolder: acc.accountHolder?.trim() || "Layung Coffee Roastery",
            active: Boolean(acc.active),
          }))
      : currentPay.accounts;

    current.paymentConfig = {
      qrisApiEnabled:
        typeof nextCfg.qrisApiEnabled === "boolean"
          ? nextCfg.qrisApiEnabled
          : currentPay.qrisApiEnabled,
      qrisProvider: validProviders.includes(nextCfg.qrisProvider)
        ? nextCfg.qrisProvider
        : currentPay.qrisProvider,
      qrisAdminFeePercent:
        typeof nextCfg.qrisAdminFeePercent === "number" &&
        Number.isFinite(nextCfg.qrisAdminFeePercent) &&
        nextCfg.qrisAdminFeePercent >= 0 &&
        nextCfg.qrisAdminFeePercent <= 10
          ? Number(nextCfg.qrisAdminFeePercent.toFixed(2))
          : currentPay.qrisAdminFeePercent,
      manualTransferEnabled:
        typeof nextCfg.manualTransferEnabled === "boolean"
          ? nextCfg.manualTransferEnabled
          : currentPay.manualTransferEnabled,
      manualAdminFee:
        typeof nextCfg.manualAdminFee === "number" &&
        Number.isFinite(nextCfg.manualAdminFee) &&
        nextCfg.manualAdminFee >= 0
          ? Math.round(nextCfg.manualAdminFee)
          : currentPay.manualAdminFee,
      accounts: sanitizedAccounts,
    };
  }

  current.updatedAt = new Date().toISOString();
  writeStore(store);
  return { ...current };
}

const VALID_CAREER_DEPARTMENTS: CareerDepartment[] = [
  "Bar & Coffee",
  "Kitchen & Pastry",
  "Operasional",
  "Roastery",
];

const VALID_CAREER_TYPES: CareerEmploymentType[] = [
  "Full-Time",
  "Part-Time",
  "Freelance / Weekend",
];

const VALID_APPLICATION_STATUSES: CareerApplicationStatus[] = [
  "new",
  "reviewing",
  "interview",
  "hired",
  "declined",
];

export function getCareerJobs(options?: { onlyOpen?: boolean }): CareerJob[] {
  const store = ensureStoreFile();
  let list = [...store.careerJobs];
  if (options?.onlyOpen) {
    list = list.filter((job) => job.isOpen);
  }
  return list.sort((a, b) => {
    if (a.urgent !== b.urgent) return a.urgent ? -1 : 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function createCareerJob(input: CreateCareerJobInput): CareerJob {
  const store = ensureStoreFile();
  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length < 3) {
    throw new StoreError(400, "Judul posisi minimal 3 karakter.");
  }
  const department = VALID_CAREER_DEPARTMENTS.includes(input.department)
    ? input.department
    : "Bar & Coffee";
  const employmentType = VALID_CAREER_TYPES.includes(input.employmentType)
    ? input.employmentType
    : "Full-Time";
  const now = new Date().toISOString();

  const job: CareerJob = {
    id: `job_${crypto.randomUUID().slice(0, 8)}`,
    title,
    department,
    employmentType,
    location: input.location?.trim() || "Arcamanik, Bandung",
    urgent: Boolean(input.urgent),
    isOpen: input.isOpen !== false,
    summary: input.summary?.trim() || "",
    responsibilities: Array.isArray(input.responsibilities)
      ? input.responsibilities.map((r) => r.trim()).filter(Boolean)
      : [],
    requirements: Array.isArray(input.requirements)
      ? input.requirements.map((r) => r.trim()).filter(Boolean)
      : [],
    createdAt: now,
    updatedAt: now,
  };

  store.careerJobs.unshift(job);
  writeStore(store);
  return { ...job };
}

export function updateCareerJob(
  id: string,
  patch: UpdateCareerJobInput
): CareerJob {
  const store = ensureStoreFile();
  const job = store.careerJobs.find((j) => j.id === id);
  if (!job) {
    throw new StoreError(404, "Lowongan tidak ditemukan.");
  }

  if (typeof patch.title === "string" && patch.title.trim().length >= 3) {
    job.title = patch.title.trim();
  }
  if (patch.department && VALID_CAREER_DEPARTMENTS.includes(patch.department)) {
    job.department = patch.department;
  }
  if (
    patch.employmentType &&
    VALID_CAREER_TYPES.includes(patch.employmentType)
  ) {
    job.employmentType = patch.employmentType;
  }
  if (typeof patch.location === "string" && patch.location.trim()) {
    job.location = patch.location.trim();
  }
  if (typeof patch.urgent === "boolean") {
    job.urgent = patch.urgent;
  }
  if (typeof patch.isOpen === "boolean") {
    job.isOpen = patch.isOpen;
  }
  if (typeof patch.summary === "string") {
    job.summary = patch.summary.trim();
  }
  if (Array.isArray(patch.responsibilities)) {
    job.responsibilities = patch.responsibilities
      .map((r) => r.trim())
      .filter(Boolean);
  }
  if (Array.isArray(patch.requirements)) {
    job.requirements = patch.requirements
      .map((r) => r.trim())
      .filter(Boolean);
  }

  job.updatedAt = new Date().toISOString();
  writeStore(store);
  return { ...job };
}

export function deleteCareerJob(id: string): void {
  const store = ensureStoreFile();
  const idx = store.careerJobs.findIndex((j) => j.id === id);
  if (idx === -1) {
    throw new StoreError(404, "Lowongan tidak ditemukan.");
  }
  store.careerJobs.splice(idx, 1);
  writeStore(store);
}

export function getCareerApplications(): CareerApplication[] {
  const store = ensureStoreFile();
  return [...store.careerApplications].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createCareerApplication(
  input: CreateCareerApplicationInput
): CareerApplication {
  const store = ensureStoreFile();
  const fullName =
    typeof input.fullName === "string" ? input.fullName.trim() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const jobTitle =
    typeof input.jobTitle === "string" ? input.jobTitle.trim() : "";

  if (fullName.length < 2) {
    throw new StoreError(400, "Nama lengkap wajib diisi.");
  }
  if (phone.length < 8) {
    throw new StoreError(400, "Nomor WhatsApp wajib diisi dengan benar.");
  }
  if (!jobTitle) {
    throw new StoreError(400, "Posisi yang dilamar wajib dipilih.");
  }

  const now = new Date().toISOString();
  const application: CareerApplication = {
    id: `app_${crypto.randomUUID().slice(0, 8)}`,
    jobId: input.jobId ?? null,
    jobTitle,
    fullName,
    phone,
    email: input.email?.trim() || "",
    experienceSummary: input.experienceSummary?.trim() || "",
    cvUrl: input.cvUrl?.trim() || "",
    availability: input.availability?.trim() || "Siap mulai secepatnya",
    status: "new",
    createdAt: now,
    updatedAt: now,
  };

  store.careerApplications.unshift(application);
  writeStore(store);
  return { ...application };
}

export function updateCareerApplicationStatus(
  id: string,
  status: CareerApplicationStatus
): CareerApplication {
  const store = ensureStoreFile();
  const app = store.careerApplications.find((a) => a.id === id);
  if (!app) {
    throw new StoreError(404, "Data lamaran tidak ditemukan.");
  }
  if (!VALID_APPLICATION_STATUSES.includes(status)) {
    throw new StoreError(400, "Status lamaran tidak valid.");
  }
  app.status = status;
  app.updatedAt = new Date().toISOString();
  writeStore(store);
  return { ...app };
}
