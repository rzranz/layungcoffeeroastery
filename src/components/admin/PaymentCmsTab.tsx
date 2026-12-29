"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Landmark,
  Plus,
  QrCode,
  Save,
  ShieldCheck,
  Trash2,
  Wallet,
} from "lucide-react";
import type {
  CmsStoreSettings,
  PaymentAccount,
  PaymentConfig,
  PaymentGatewayProvider,
} from "@/types";

interface PaymentCmsTabProps {
  settings: CmsStoreSettings | null;
  databaseInfo: { configured: boolean; provider: string } | null;
  usingDemoCredentials: boolean;
  onUpdated: (next: CmsStoreSettings) => void;
}

const GATEWAY_PROVIDERS: Array<{
  value: PaymentGatewayProvider;
  label: string;
}> = [
  { value: "midtrans", label: "Midtrans Core API (QRIS)" },
  { value: "xendit", label: "Xendit QR Codes" },
  { value: "tripay", label: "Tripay Closed Payment" },
  { value: "manual_preview", label: "Mode Simulasi (Belum Hubung Gateway)" },
];

export default function PaymentCmsTab({
  settings,
  databaseInfo,
  usingDemoCredentials,
  onUpdated,
}: PaymentCmsTabProps) {
  const initialConfig: PaymentConfig = settings?.paymentConfig ?? {
    qrisApiEnabled: true,
    qrisProvider: "midtrans",
    qrisAdminFeePercent: 0.7,
    manualTransferEnabled: true,
    manualAdminFee: 0,
    accounts: [],
  };

  const [config, setConfig] = useState<PaymentConfig>(initialConfig);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [newType, setNewType] = useState<"bank" | "ewallet">("bank");
  const [newProvider, setNewProvider] = useState("");
  const [newNumber, setNewNumber] = useState("");
  const [newHolder, setNewHolder] = useState("Layung Coffee Roastery");

  const handleAddAccount = () => {
    if (!newProvider.trim() || !newNumber.trim()) return;
    const nextAccount: PaymentAccount = {
      id: `acc_${Date.now()}`,
      type: newType,
      providerName: newProvider.trim(),
      accountNumber: newNumber.trim(),
      accountHolder: newHolder.trim() || "Layung Coffee Roastery",
      active: true,
    };
    setConfig((prev) => ({
      ...prev,
      accounts: [...prev.accounts, nextAccount],
    }));
    setNewProvider("");
    setNewNumber("");
  };

  const handleToggleAccount = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) =>
        acc.id === id ? { ...acc, active: !acc.active } : acc
      ),
    }));
  };

  const handleDeleteAccount = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      accounts: prev.accounts.filter((acc) => acc.id !== id),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage(null);
    setSaveError(null);
    try {
      const res = await fetch("/api/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentConfig: config }),
      });
      const data = (await res.json()) as {
        settings?: CmsStoreSettings;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        throw new Error(data.error ?? "Gagal menyimpan konfigurasi pembayaran.");
      }
      onUpdated(data.settings);
      setSaveMessage("Pengaturan pembayaran & rekening berhasil disimpan.");
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Superadmin Header & Status */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-3xl border border-[#E6E1DA] bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#161514] text-white">
              <Database className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold tracking-wider text-[#6B655F] uppercase">
                Status Penyimpanan Database
              </p>
              <p className="mt-1 text-sm font-bold text-[#161514]">
                {databaseInfo?.provider ?? "Local JSON Store"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B655F]">
                {databaseInfo?.configured
                  ? "Koneksi database sudah terdeteksi di environment variable."
                  : "Skema PostgreSQL sudah siap di file supabase/schema.sql. Tambahkan DATABASE_URL atau Supabase keys di Vercel Environment Variables agar pesanan tersimpan permanen lintas sesi."}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[#E6E1DA] bg-white p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#C84E1B]/12 text-[#B84718]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold tracking-wider text-[#6B655F] uppercase">
                Akses Superadmin & Keamanan
              </p>
              <p className="mt-1 text-sm font-bold text-[#161514]">
                Hanya Superadmin yang dapat mengubah rekening & biaya admin
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B655F]">
                {usingDemoCredentials
                  ? "Saat ini memakai kredensial default dev. Sebelum produksi penuh, atur SUPERADMIN_PASSWORD, ADMIN_OPS_PASSWORD, dan AUTH_SECRET di Vercel Dashboard."
                  : "Kredensial produksi aktif dari Environment Variables."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Banners */}
      {saveMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{saveMessage}</span>
        </div>
      )}
      {saveError && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{saveError}</span>
        </div>
      )}

      {/* QRIS API Gateway Config */}
      <section className="rounded-3xl border border-[#E6E1DA] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E1DA] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F7F5F2] text-[#161514]">
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold uppercase">
                1. QRIS Otomatis (API Pihak Ketiga)
              </h2>
              <p className="text-xs text-[#6B655F]">
                Verifikasi otomatis, biaya layanan/MDR mengikuti tarif payment gateway.
              </p>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#161514]">
            <input
              type="checkbox"
              checked={config.qrisApiEnabled}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  qrisApiEnabled: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-[#C84E1B]"
            />
            <span>Aktifkan Opsi QRIS API</span>
          </label>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="qris-provider"
              className="mb-1.5 block text-xs font-semibold tracking-wider text-[#6B655F] uppercase"
            >
              Provider Gateway
            </label>
            <select
              id="qris-provider"
              value={config.qrisProvider}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  qrisProvider: e.target.value as PaymentGatewayProvider,
                }))
              }
              className="min-h-[44px] w-full rounded-xl border border-[#E6E1DA] bg-[#F7F5F2] px-3.5 py-2.5 text-sm text-[#161514] focus:border-[#C84E1B] focus:bg-white focus:outline-none"
            >
              {GATEWAY_PROVIDERS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="qris-fee-percent"
              className="mb-1.5 block text-xs font-semibold tracking-wider text-[#6B655F] uppercase"
            >
              Biaya Admin / MDR QRIS (%)
            </label>
            <input
              id="qris-fee-percent"
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={config.qrisAdminFeePercent}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  qrisAdminFeePercent: Number(e.target.value) || 0,
                }))
              }
              className="min-h-[44px] w-full rounded-xl border border-[#E6E1DA] bg-[#F7F5F2] px-3.5 py-2.5 font-mono text-sm text-[#161514] focus:border-[#C84E1B] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#6B655F]">
              Umumnya 0.7% untuk QRIS reguler. Ditampilkan transparan di layar checkout tamu.
            </p>
          </div>
        </div>
      </section>

      {/* Manual Transfer & E-Wallet Accounts */}
      <section className="rounded-3xl border border-[#E6E1DA] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E1DA] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F7F5F2] text-[#161514]">
              <Landmark className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold uppercase">
                2. Transfer Manual & E-Wallet Layung
              </h2>
              <p className="text-xs text-[#6B655F]">
                Lebih hemat biaya admin (Rp 0). Tamu unggah bukti bayar, kasir cek manual di POS.
              </p>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#161514]">
            <input
              type="checkbox"
              checked={config.manualTransferEnabled}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  manualTransferEnabled: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-[#C84E1B]"
            />
            <span>Aktifkan Transfer Manual</span>
          </label>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {config.accounts.map((acc) => (
            <div
              key={acc.id}
              className={`flex items-start justify-between gap-3 rounded-2xl border p-4 ${
                acc.active
                  ? "border-[#E6E1DA] bg-[#F7F5F2]/60"
                  : "border-dashed border-[#E6E1DA] bg-[#F7F5F2]/30 opacity-65"
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {acc.type === "bank" ? (
                    <Landmark className="h-4 w-4 text-[#161514]" />
                  ) : (
                    <Wallet className="h-4 w-4 text-[#B84718]" />
                  )}
                  <p className="text-sm font-bold text-[#161514]">
                    {acc.providerName}
                  </p>
                  <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#6B655F] uppercase">
                    {acc.type}
                  </span>
                </div>
                <p className="mt-1 font-mono text-sm font-bold text-[#161514]">
                  {acc.accountNumber}
                </p>
                <p className="text-xs text-[#6B655F]">a.n. {acc.accountHolder}</p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleToggleAccount(acc.id)}
                  className="min-h-[36px] rounded-lg border border-[#E6E1DA] bg-white px-2.5 text-[11px] font-semibold text-[#161514] hover:border-[#161514]"
                >
                  {acc.active ? "Aktif" : "Nonaktif"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteAccount(acc.id)}
                  aria-label={`Hapus rekening ${acc.providerName}`}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B655F] hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add New Account Form */}
        <div className="mt-5 rounded-2xl border border-[#E6E1DA] bg-[#F7F5F2] p-4">
          <p className="text-xs font-bold tracking-wider text-[#161514] uppercase">
            Tambah Rekening Bank / E-Wallet
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <select
              value={newType}
              onChange={(e) =>
                setNewType(e.target.value === "ewallet" ? "ewallet" : "bank")
              }
              aria-label="Jenis rekening"
              className="min-h-[44px] rounded-xl border border-[#E6E1DA] bg-white px-3 text-xs font-semibold text-[#161514]"
            >
              <option value="bank">Bank Transfer</option>
              <option value="ewallet">E-Wallet</option>
            </select>
            <input
              type="text"
              value={newProvider}
              onChange={(e) => setNewProvider(e.target.value)}
              placeholder="Nama Bank/Wallet (mis. BRI / OVO)"
              className="min-h-[44px] rounded-xl border border-[#E6E1DA] bg-white px-3 text-xs text-[#161514]"
            />
            <input
              type="text"
              value={newNumber}
              onChange={(e) => setNewNumber(e.target.value)}
              placeholder="No. Rekening / No. HP"
              className="min-h-[44px] rounded-xl border border-[#E6E1DA] bg-white px-3 font-mono text-xs text-[#161514]"
            />
            <button
              type="button"
              onClick={handleAddAccount}
              disabled={!newProvider.trim() || !newNumber.trim()}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#161514] px-4 text-xs font-semibold text-white transition hover:bg-[#2C2A28] disabled:opacity-45"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah</span>
            </button>
          </div>
          <div className="mt-2.5">
            <input
              type="text"
              value={newHolder}
              onChange={(e) => setNewHolder(e.target.value)}
              placeholder="Atas Nama Pemilik Rekening"
              className="min-h-[40px] w-full rounded-xl border border-[#E6E1DA] bg-white px-3 text-xs text-[#161514] sm:max-w-sm"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C84E1B] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#AD4114] disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>
              {saving ? "Menyimpan..." : "Simpan Pengaturan Pembayaran"}
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
