"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CalendarClock,
  CreditCard,
  LayoutDashboard,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  UtensilsCrossed,
} from "lucide-react";
import type {
  AuthUser,
  CareerApplication,
  CareerJob,
  CmsStoreSettings,
  EventBooking,
  MenuItem,
  ShiftAnalytics,
  TableWithOrders,
} from "@/types";
import CareersCmsTab from "./CareersCmsTab";
import EventsCmsTab from "./EventsCmsTab";
import MenuCmsTab from "./MenuCmsTab";
import OverviewCmsTab, { type AdminTabId } from "./OverviewCmsTab";
import PaymentCmsTab from "./PaymentCmsTab";
import StoreCmsTab from "./StoreCmsTab";

type ExtendedAdminTabId = AdminTabId | "careers" | "payments";

const QUICK_LINKS = [
  { href: "/", label: "Website" },
  { href: "/menu", label: "Menu" },
  { href: "/events", label: "Event" },
  { href: "/order", label: "Order" },
  { href: "/pos", label: "POS Kasir" },
];

export default function AdminWorkspace() {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [usingDemoCredentials, setUsingDemoCredentials] = useState(false);
  const [databaseInfo, setDatabaseInfo] = useState<{
    configured: boolean;
    provider: string;
  } | null>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ExtendedAdminTabId>("overview");

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [bookings, setBookings] = useState<EventBooking[]>([]);
  const [tables, setTables] = useState<TableWithOrders[]>([]);
  const [analytics, setAnalytics] = useState<ShiftAnalytics | null>(null);
  const [cmsSettings, setCmsSettings] = useState<CmsStoreSettings | null>(null);
  const [careerJobs, setCareerJobs] = useState<CareerJob[]>([]);
  const [careerApplications, setCareerApplications] = useState<
    CareerApplication[]
  >([]);

  const [initialLoading, setInitialLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkAuthSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = (await res.json()) as {
        authenticated?: boolean;
        user?: AuthUser | null;
        usingDemoCredentials?: boolean;
        database?: { configured: boolean; provider: string };
      };
      setUsingDemoCredentials(Boolean(data.usingDemoCredentials));
      if (res.ok && data.authenticated && data.user) {
        setAuthUser(data.user);
        setDatabaseInfo(data.database ?? null);
      } else {
        setAuthUser(null);
      }
    } catch {
      setAuthUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkAuthSession();
  }, [checkAuthSession]);

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loginSubmitting) return;
    setLoginSubmitting(true);
    setLoginError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword,
        }),
      });
      const data = (await res.json()) as { user?: AuthUser; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error ?? "Email atau kata sandi salah.");
      }
      setAuthUser(data.user);
      setLoginPassword("");
      await checkAuthSession();
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Gagal masuk ke CMS Admin."
      );
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthUser(null);
    setActiveTab("overview");
  };

  const fetchAllData = useCallback(async (isInitial = false) => {
    if (!isInitial) setSyncing(true);
    try {
      const responses = await Promise.all([
        fetch("/api/menu", { cache: "no-store" }),
        fetch("/api/events", { cache: "no-store" }),
        fetch("/api/tables", { cache: "no-store" }),
        fetch("/api/analytics", { cache: "no-store" }),
        fetch("/api/cms", { cache: "no-store" }),
        fetch("/api/careers", { cache: "no-store" }),
        fetch("/api/careers/applications", { cache: "no-store" }),
      ]);

      if (responses.slice(0, 5).some((res) => !res.ok)) {
        throw new Error("Gagal memuat sebagian data CMS Admin.");
      }

      const [
        menuJson,
        eventsJson,
        tablesJson,
        analyticsJson,
        cmsJson,
        jobsJson,
        appsJson,
      ] = (await Promise.all(
        responses.map((res) => (res.ok ? res.json() : {}))
      )) as [
        { items?: MenuItem[] },
        { bookings?: EventBooking[] },
        { tables?: TableWithOrders[] },
        { analytics?: ShiftAnalytics },
        { settings?: CmsStoreSettings },
        { jobs?: CareerJob[] },
        { applications?: CareerApplication[] }
      ];

      setMenuItems(menuJson.items ?? []);
      setBookings(eventsJson.bookings ?? []);
      setTables(tablesJson.tables ?? []);
      setAnalytics(analyticsJson.analytics ?? null);
      setCmsSettings(cmsJson.settings ?? null);
      setCareerJobs(jobsJson.jobs ?? []);
      setCareerApplications(appsJson.applications ?? []);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyinkronkan data CMS."
      );
    } finally {
      setInitialLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    if (!authUser) return;
    void fetchAllData(true);
  }, [authUser, fetchAllData]);

  const pendingEventsCount = useMemo(
    () => bookings.filter((b) => b.status === "pending").length,
    [bookings]
  );

  const isSuperadmin = authUser?.role === "superadmin";

  const tabs: Array<{
    id: ExtendedAdminTabId;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    highlightBadge?: boolean;
  }> = [
    { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
    {
      id: "menu",
      label: "Manajemen Menu",
      icon: UtensilsCrossed,
      badge: menuItems.length,
    },
    {
      id: "events",
      label: "Pengajuan Event",
      icon: CalendarClock,
      badge: pendingEventsCount,
      highlightBadge: pendingEventsCount > 0,
    },
    {
      id: "careers",
      label: "Karir & Pelamar",
      icon: Briefcase,
      badge: careerApplications.filter((a) => a.status === "new").length,
      highlightBadge:
        careerApplications.filter((a) => a.status === "new").length > 0,
    },
    { id: "store", label: "Konten & Toko", icon: SlidersHorizontal },
    ...(isSuperadmin
      ? [
          {
            id: "payments" as const,
            label: "Pembayaran & Sistem",
            icon: CreditCard,
          },
        ]
      : []),
  ];

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F2EB] px-4">
        <p className="font-mono text-xs text-[#556058]">
          Memeriksa sesi admin...
        </p>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F2EB] px-4 py-10 text-[#1E2822]">
        <div className="w-full max-w-md rounded-3xl border border-[#DFD9CC] bg-white p-7 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <img
              src="/images/layung-logo.jpg"
              alt="Logo Layung Coffee Roastery"
              width={44}
              height={44}
              className="h-11 w-11 rounded-full border border-[#DFD9CC] object-cover"
            />
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#8F5318] uppercase">
                Akses Internal
              </p>
              <h1 className="font-display text-2xl font-extrabold uppercase">
                Login CMS Layung
              </h1>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#556058]">
            Masuk sebagai <strong>Admin Operasional</strong> (kelola menu, event,
            konten toko) atau <strong>Superadmin</strong> (akses penuh termasuk
            rekening pembayaran & konfigurasi QRIS API).
          </p>

          <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#556058] uppercase"
              >
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="superadmin@layungcoffee.id"
                className="min-h-[44px] w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold tracking-wider text-[#556058] uppercase"
              >
                Kata Sandi
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="min-h-[44px] w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
              />
            </div>

            {loginError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginSubmitting}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E2822] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A86420] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{loginSubmitting ? "Memverifikasi..." : "Masuk ke CMS"}</span>
            </button>
          </form>

          {usingDemoCredentials && (
            <div className="mt-6 rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] p-4 text-xs text-[#556058]">
              <p className="font-semibold text-[#1E2822]">
                Kredensial Default (Mode Dev / Sebelum Env Diset):
              </p>
              <div className="mt-2 space-y-1.5 font-mono text-[11px]">
                <p>
                  <strong>Superadmin:</strong> superadmin@layungcoffee.id / LayungSuper#2026
                </p>
                <p>
                  <strong>Operasional:</strong> operasional@layungcoffee.id / LayungOps#2026
                </p>
              </div>
              <p className="mt-2 text-[11px]">
                Ubah di Vercel Environment Variables (SUPERADMIN_PASSWORD & ADMIN_OPS_PASSWORD) sebelum live penuh.
              </p>
            </div>
          )}

          <div className="mt-5 text-center">
            <Link
              href="/"
              className="text-xs font-semibold text-[#556058] hover:text-[#1E2822]"
            >
              Kembali ke Beranda Layung Coffee
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F2EB] pb-12 text-[#1E2822]">
      {/* Sticky Editorial-Dark Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#1E2822] text-[#F5F2EB]">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="Kembali ke website Layung Coffee"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/15"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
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
                    Layung CMS Admin
                  </p>
                  <p className="text-[11px] text-white/65">
                    Menu, Event & Konten Toko
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                <ShieldCheck className="h-3.5 w-3.5 text-[#E3A857]" aria-hidden="true" />
                <span>{isSuperadmin ? "Superadmin" : "Admin Operasional"}</span>
              </div>

              <button
                type="button"
                onClick={() => void fetchAllData(false)}
                aria-label="Segarkan data CMS"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85 transition hover:bg-red-500/20 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </button>

              <nav
                aria-label="Tautan cepat halaman Layung"
                className="flex flex-wrap items-center gap-1.5"
              >
                {QUICK_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                      link.href === "/pos"
                        ? "border-[#A86420]/50 bg-[#A86420]/15 text-white hover:bg-[#A86420]"
                        : "border-white/15 bg-white/5 text-white/85 hover:bg-white/15 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {/* 4-Tab Navigation */}
          <nav
            aria-label="Navigasi CMS Admin"
            className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#A86420] text-white"
                      : "bg-white/5 text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {typeof tab.badge === "number" && tab.badge > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        active
                          ? "bg-white text-[#A86420]"
                          : tab.highlightBadge
                          ? "bg-[#A86420] text-white"
                          : "bg-white/15 text-white"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        {error && (
          <div
            role="alert"
            className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void fetchAllData(false)}
              className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {activeTab === "overview" && (
          <OverviewCmsTab
            menuItems={menuItems}
            bookings={bookings}
            tables={tables}
            analytics={analytics}
            loading={initialLoading}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === "menu" && (
          <MenuCmsTab
            menuItems={menuItems}
            loading={initialLoading}
            onMenuChanged={() => fetchAllData(false)}
          />
        )}

        {activeTab === "events" && (
          <EventsCmsTab
            bookings={bookings}
            loading={initialLoading}
            onBookingsChanged={() => fetchAllData(false)}
          />
        )}

        {activeTab === "careers" && (
          <CareersCmsTab
            jobs={careerJobs}
            applications={careerApplications}
            onChanged={() => fetchAllData(false)}
          />
        )}

        {activeTab === "store" && (
          <StoreCmsTab
            settings={cmsSettings}
            loading={initialLoading}
            onSettingsSaved={(updated) => setCmsSettings(updated)}
          />
        )}

        {activeTab === "payments" && isSuperadmin && (
          <PaymentCmsTab
            settings={cmsSettings}
            databaseInfo={databaseInfo}
            usingDemoCredentials={usingDemoCredentials}
            onUpdated={(updated) => setCmsSettings(updated)}
          />
        )}
      </main>
    </div>
  );
}
