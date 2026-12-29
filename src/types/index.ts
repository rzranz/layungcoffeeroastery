export type MenuCategory =
  | "Signature Drink"
  | "Espresso Based"
  | "Manual Brew"
  | "Non-Coffee"
  | "Pastry & Food"
  | "Coffee Beans";

export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export type AdminRole = "superadmin" | "admin_operasional";

export interface AuthUser {
  email: string;
  name: string;
  role: AdminRole;
}

export type PaymentMethod = "cash" | "qris" | "card" | "manual_transfer";

export type PaymentStatus =
  | "unpaid"
  | "pending_verification"
  | "paid"
  | "rejected";

export type PaymentGatewayProvider =
  | "midtrans"
  | "xendit"
  | "tripay"
  | "manual_preview";

export interface PaymentAccount {
  id: string;
  type: "bank" | "ewallet";
  providerName: string;
  accountNumber: string;
  accountHolder: string;
  active: boolean;
}

export interface PaymentConfig {
  qrisApiEnabled: boolean;
  qrisProvider: PaymentGatewayProvider;
  qrisAdminFeePercent: number;
  manualTransferEnabled: boolean;
  manualAdminFee: number;
  accounts: PaymentAccount[];
}

export type OrderSource = "table_qr" | "pos_dine_in" | "pos_takeaway";

export type TableStatus = "available" | "occupied" | "billing";

export type DrinkTemp = "Hot" | "Iced";

export type SugarLevel = "Normal" | "Less Sugar" | "No Sugar";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number;
  image: string;
  tag: "Best Seller" | "Signature" | "Must Try" | "New" | null;
  available: boolean;
  customizable: boolean;
  extraShotPrice: number;
}

export interface OrderItemModifiers {
  temp?: DrinkTemp;
  sugar?: SugarLevel;
  extraShot?: boolean;
  notes?: string;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  unitPrice: number;
  extraShotPrice: number;
  quantity: number;
  modifiers?: OrderItemModifiers;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  source: OrderSource;
  tableId: string | null;
  tableNumber: string | null;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  taxRate: 0.1;
  taxAmount: number;
  paymentFee: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  paymentChannel?: string | null;
  paymentProofDataUrl?: string | null;
  paymentRejectionReason?: string | null;
  amountPaid: number | null;
  changeAmount: number | null;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
}

export interface TableInfo {
  id: string;
  tableNumber: string;
  zone: "Indoor" | "Bar" | "Outdoor";
  capacity: number;
  status: TableStatus;
  activeOrderIds: string[];
}

export interface TableWithOrders extends TableInfo {
  activeOrders: Order[];
  activeOrderCount: number;
  unpaidOrderCount: number;
  unpaidTotal: number;
  totalActiveAmount: number;
}

export interface ShiftAnalytics {
  totalRevenue: number;
  totalOrders: number;
  paidOrders: number;
  unpaidOrders: number;
  activeOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  averageOrderValue: number;
  revenueByPaymentMethod: Record<PaymentMethod, number>;
  ordersBySource: Record<OrderSource, number>;
  topItems: Array<{
    menuItemId: string;
    name: string;
    quantity: number;
    revenue: number;
  }>;
  occupiedTables: number;
  totalTables: number;
  generatedAt: string;
}

export interface CreateOrderItemInput {
  menuItemId: string;
  quantity: number;
  modifiers?: OrderItemModifiers;
}

export interface CreateOrderInput {
  source: OrderSource;
  tableId?: string | null;
  customerName?: string;
  items: CreateOrderItemInput[];
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod | null;
  paymentChannel?: string | null;
  paymentProofDataUrl?: string | null;
  amountPaid?: number | null;
}

export interface UpdateOrderInput {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentChannel?: string | null;
  paymentProofDataUrl?: string | null;
  paymentRejectionReason?: string | null;
  amountPaid?: number;
}

export interface UpdateTableInput {
  action?: "settle_bill" | "clear_table";
  status?: TableStatus;
  paymentMethod?: PaymentMethod;
  amountPaid?: number;
}

export type EventBookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "declined";

export type EventSpaceOption =
  | "Area Lt. 1 Indoor AC"
  | "Lt. 1 Semi Outdoor"
  | "Lt. 2 Outdoor & Rooftop"
  | "Lt. 2 Semi Outdoor"
  | "Full Venue Layung";

export type EventTypeOption =
  | "Community Gathering"
  | "Corporate Meeting / WFC"
  | "Intimate Wedding / Engagement"
  | "Birthday / Private Party"
  | "Nobar / Watch Party"
  | "Workshop / Cupping";

export type EventCateringPackage =
  | "Coffee Break"
  | "Coffee + Pastry"
  | "Full Meal & Coffee"
  | "Custom / Diskusi";

export interface EventBooking {
  id: string;
  bookingCode: string;
  picName: string;
  organizationName: string;
  phone: string;
  email: string;
  eventType: EventTypeOption;
  eventDate: string;
  startTime: string;
  durationHours: number;
  guestCount: number;
  preferredSpace: EventSpaceOption;
  cateringPackage: EventCateringPackage;
  notes: string;
  status: EventBookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventBookingInput {
  picName: string;
  organizationName: string;
  phone: string;
  email?: string;
  eventType?: EventTypeOption;
  eventDate: string;
  startTime?: string;
  durationHours?: number;
  guestCount: number;
  preferredSpace?: EventSpaceOption;
  cateringPackage?: EventCateringPackage;
  notes?: string;
}

export interface UpdateEventBookingInput {
  status?: EventBookingStatus;
  notes?: string;
  preferredSpace?: EventSpaceOption;
  eventDate?: string;
  startTime?: string;
  durationHours?: number;
  guestCount?: number;
  cateringPackage?: EventCateringPackage;
}

export interface CreateMenuItemInput {
  name: string;
  category: MenuCategory;
  description?: string;
  price: number;
  image?: string;
  tag?: MenuItem["tag"];
  available?: boolean;
  customizable?: boolean;
  extraShotPrice?: number;
}

export interface UpdateMenuItemInput {
  name?: string;
  category?: MenuCategory;
  description?: string;
  price?: number;
  image?: string;
  tag?: MenuItem["tag"];
  available?: boolean;
  customizable?: boolean;
  extraShotPrice?: number;
}

export interface CmsStoreSettings {
  brandFullName: string;
  address: string;
  hours: string;
  hoursShort: string;
  isOpenNow: boolean;
  announcementText: string;
  spotlightTitle: string;
  spotlightDescription: string;
  spotlightPrice: number;
  instagramHandle: string;
  whatsappUrl: string;
  paymentConfig: PaymentConfig;
  updatedAt: string;
}

export type CareerDepartment =
  | "Bar & Coffee"
  | "Kitchen & Pastry"
  | "Operasional"
  | "Roastery";

export type CareerEmploymentType =
  | "Full-Time"
  | "Part-Time"
  | "Freelance / Weekend";

export type CareerApplicationStatus =
  | "new"
  | "reviewing"
  | "interview"
  | "hired"
  | "declined";

export interface CareerJob {
  id: string;
  title: string;
  department: CareerDepartment;
  employmentType: CareerEmploymentType;
  location: string;
  urgent: boolean;
  isOpen: boolean;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCareerJobInput {
  title: string;
  department: CareerDepartment;
  employmentType: CareerEmploymentType;
  location?: string;
  urgent?: boolean;
  isOpen?: boolean;
  summary: string;
  responsibilities?: string[];
  requirements?: string[];
}

export interface UpdateCareerJobInput {
  title?: string;
  department?: CareerDepartment;
  employmentType?: CareerEmploymentType;
  location?: string;
  urgent?: boolean;
  isOpen?: boolean;
  summary?: string;
  responsibilities?: string[];
  requirements?: string[];
}

export interface CareerApplication {
  id: string;
  jobId: string | null;
  jobTitle: string;
  fullName: string;
  phone: string;
  email: string;
  experienceSummary: string;
  cvUrl: string;
  availability: string;
  status: CareerApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCareerApplicationInput {
  jobId?: string | null;
  jobTitle: string;
  fullName: string;
  phone: string;
  email?: string;
  experienceSummary: string;
  cvUrl?: string;
  availability?: string;
}

// Legacy exports kept for backward compatibility with unused legacy components
export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: string;
  image: string;
  tag: string | null;
}

export type Category =
  | "All"
  | "Coffee Beans"
  | "Signature Drink"
  | "Manual Brew"
  | "Espresso Based";
