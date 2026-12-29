"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Save,
  Sparkles,
  Store,
} from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { CmsStoreSettings } from "@/types";

interface StoreCmsTabProps {
  settings: CmsStoreSettings | null;
  loading: boolean;
  onSettingsSaved: (updated: CmsStoreSettings) => void;
}

interface StoreFormState {
  brandFullName: string;
  address: string;
  hours: string;
  hoursShort: string;
  isOpenNow: boolean;
  announcementText: string;
  spotlightTitle: string;
  spotlightDescription: string;
  spotlightPrice: string;
  instagramHandle: string;
  whatsappUrl: string;
}

function toFormState(settings: CmsStoreSettings): StoreFormState {
  return {
    brandFullName: settings.brandFullName,
    address: settings.address,
    hours: settings.hours,
    hoursShort: settings.hoursShort,
    isOpenNow: settings.isOpenNow,
    announcementText: settings.announcementText,
    spotlightTitle: settings.spotlightTitle,
    spotlightDescription: settings.spotlightDescription,
    spotlightPrice: String(settings.spotlightPrice),
    instagramHandle: settings.instagramHandle,
    whatsappUrl: settings.whatsappUrl,
  };
}

export default function StoreCmsTab({
  settings,
  loading,
  onSettingsSaved,
}: StoreCmsTabProps) {
  const [form, setForm] = useState<StoreFormState | null>(
    settings ? toFormState(settings) : null
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setForm(toFormState(settings));
    }
  }, [settings]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) return;

    const parsedPrice = Number(form.spotlightPrice);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Harga spotlight harus berupa angka positif.");
      return;
    }

    setSaving(true);
    setError(null);
    setSavedAt(null);

    try {
      const res = await fetch("/api/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandFullName: form.brandFullName.trim(),
          address: form.address.trim(),
          hours: form.hours.trim(),
          hoursShort: form.hoursShort.trim(),
          isOpenNow: form.isOpenNow,
          announcementText: form.announcementText.trim(),
          spotlightTitle: form.spotlightTitle.trim(),
          spotlightDescription: form.spotlightDescription.trim(),
          spotlightPrice: Math.round(parsedPrice),
          instagramHandle: form.instagramHandle.trim(),
          whatsappUrl: form.whatsappUrl.trim(),
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        settings?: CmsStoreSettings;
        error?: string;
      };

      if (!res.ok || !data.settings) {
        throw new Error(data.error ?? "Gagal menyimpan pengaturan toko.");
      }

      onSettingsSaved(data.settings);
      setSavedAt(data.settings.updatedAt);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan pengaturan."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="space-y-4">
        <div className="h-56 animate-pulse rounded-2xl border border-[#DFD9CC] bg-white p-6" />
        <div className="h-56 animate-pulse rounded-2xl border border-[#DFD9CC] bg-white p-6" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {savedAt && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-900"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>Pengaturan konten dan toko berhasil disimpan.</span>
          </div>
          <span className="font-mono text-[11px] text-emerald-800">
            Disimpan pada {formatDateTime(savedAt)}
          </span>
        </div>
      )}

      {/* Store Profile & Operational Status */}
      <section className="rounded-2xl border border-[#DFD9CC] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFD9CC] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1E2822] text-white">
              <Store className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#1E2822]">
                Identitas & Operasional Toko
              </h2>
              <p className="text-xs text-[#556058]">
                Informasi utama yang tampil pada halaman website dan header publik.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={form.isOpenNow}
            onClick={() =>
              setForm((prev) =>
                prev ? { ...prev, isOpenNow: !prev.isOpenNow } : prev
              )
            }
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              form.isOpenNow
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                form.isOpenNow ? "bg-emerald-500" : "bg-red-500"
              }`}
              aria-hidden="true"
            />
            <span>
              {form.isOpenNow ? "Status Toko: Buka Sekarang" : "Status Toko: Tutup"}
            </span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="cms-brand-name"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              Nama Lengkap Brand
            </label>
            <input
              id="cms-brand-name"
              type="text"
              required
              value={form.brandFullName}
              onChange={(e) =>
                setForm({ ...form, brandFullName: e.target.value })
              }
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cms-hours-short"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              Jam Operasional Singkat
            </label>
            <input
              id="cms-hours-short"
              type="text"
              required
              value={form.hoursShort}
              onChange={(e) =>
                setForm({ ...form, hoursShort: e.target.value })
              }
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="cms-hours"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              Jam Operasional Lengkap
            </label>
            <input
              id="cms-hours"
              type="text"
              required
              value={form.hours}
              onChange={(e) => setForm({ ...form, hours: e.target.value })}
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="cms-address"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              Alamat Kafe & Roastery
            </label>
            <textarea
              id="cms-address"
              rows={2}
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cms-instagram"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              Handle Instagram
            </label>
            <input
              id="cms-instagram"
              type="text"
              value={form.instagramHandle}
              onChange={(e) =>
                setForm({ ...form, instagramHandle: e.target.value })
              }
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cms-whatsapp"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              URL WhatsApp Resmi
            </label>
            <input
              id="cms-whatsapp"
              type="url"
              value={form.whatsappUrl}
              onChange={(e) =>
                setForm({ ...form, whatsappUrl: e.target.value })
              }
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Editorial Announcement & Spotlight */}
      <section className="rounded-2xl border border-[#DFD9CC] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5 border-b border-[#DFD9CC] pb-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A86420]/10 text-[#A86420]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-[#1E2822]">
              Pengumuman & Menu Spotlight
            </h2>
            <p className="text-xs text-[#556058]">
              Atur pengumuman promo terbaru dan sorotan menu unggulan di beranda.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label
              htmlFor="cms-announcement"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              Teks Pengumuman Banner
            </label>
            <input
              id="cms-announcement"
              type="text"
              value={form.announcementText}
              onChange={(e) =>
                setForm({ ...form, announcementText: e.target.value })
              }
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cms-spotlight-title"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              Judul Menu Spotlight
            </label>
            <input
              id="cms-spotlight-title"
              type="text"
              value={form.spotlightTitle}
              onChange={(e) =>
                setForm({ ...form, spotlightTitle: e.target.value })
              }
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cms-spotlight-price"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              Harga Spotlight (IDR)
            </label>
            <input
              id="cms-spotlight-price"
              type="number"
              min={0}
              step={500}
              value={form.spotlightPrice}
              onChange={(e) =>
                setForm({ ...form, spotlightPrice: e.target.value })
              }
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 font-mono text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="cms-spotlight-desc"
              className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
            >
              Deskripsi Menu Spotlight
            </label>
            <textarea
              id="cms-spotlight-desc"
              rows={3}
              value={form.spotlightDescription}
              onChange={(e) =>
                setForm({ ...form, spotlightDescription: e.target.value })
              }
              className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Footer Save Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFD9CC] bg-white px-5 py-4">
        <p className="flex items-center gap-1.5 text-xs text-[#556058]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            Pembaruan terakhir:{" "}
            {settings?.updatedAt ? formatDateTime(settings.updatedAt) : "-"}
          </span>
        </p>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#A86420] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#8C5117] disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? "Menyimpan..." : "Simpan Pengaturan"}</span>
        </button>
      </div>
    </form>
  );
}
