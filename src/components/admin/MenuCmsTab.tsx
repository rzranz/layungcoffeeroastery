"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { MENU_CATEGORIES } from "@/constants/menu";
import { formatIDR } from "@/lib/format";
import type {
  CreateMenuItemInput,
  MenuCategory,
  MenuItem,
  UpdateMenuItemInput,
} from "@/types";

interface MenuCmsTabProps {
  menuItems: MenuItem[];
  loading: boolean;
  onMenuChanged: () => Promise<void>;
}

type MenuTagOption = "" | "Best Seller" | "Signature" | "Must Try" | "New";

interface MenuFormValues {
  name: string;
  category: MenuCategory;
  price: string;
  description: string;
  image: string;
  tag: MenuTagOption;
  available: boolean;
  customizable: boolean;
  extraShotPrice: string;
}

const DEFAULT_FORM_VALUES: MenuFormValues = {
  name: "",
  category: "Signature Drink",
  price: "32000",
  description: "",
  image: "",
  tag: "",
  available: true,
  customizable: true,
  extraShotPrice: "6000",
};

const TAG_OPTIONS: Array<{ value: MenuTagOption; label: string }> = [
  { value: "", label: "Tanpa Tag" },
  { value: "Best Seller", label: "Best Seller" },
  { value: "Signature", label: "Signature" },
  { value: "Must Try", label: "Must Try" },
  { value: "New", label: "New" },
];

function itemToForm(item: MenuItem): MenuFormValues {
  return {
    name: item.name,
    category: item.category,
    price: String(item.price),
    description: item.description,
    image: item.image,
    tag: item.tag ?? "",
    available: item.available,
    customizable: item.customizable,
    extraShotPrice: String(item.extraShotPrice),
  };
}

export default function MenuCmsTab({
  menuItems,
  loading,
  onMenuChanged,
}: MenuCmsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    MenuCategory | "Semua"
  >("Semua");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [formValues, setFormValues] =
    useState<MenuFormValues>(DEFAULT_FORM_VALUES);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Close modals on Escape
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (deleteTarget && !deleting) {
        setDeleteTarget(null);
      } else if (modalOpen && !submitting) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, submitting, deleteTarget, deleting]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "Semua" || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.tag?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [menuItems, searchQuery, selectedCategory]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormValues(DEFAULT_FORM_VALUES);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setFormValues(itemToForm(item));
    setFormError(null);
    setModalOpen(true);
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    setTogglingId(item.id);
    setFeedback(null);
    try {
      const payload: UpdateMenuItemInput = { available: !item.available };
      const res = await fetch(`/api/menu/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Gagal mengubah status ketersediaan menu.");
      }
      await onMenuChanged();
      setFeedback({
        type: "success",
        message: `${item.name} ditandai ${
          !item.available ? "Tersedia" : "Habis"
        }. Perubahan langsung aktif di katalog dan POS.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengubah status menu.",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaveMenu = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = formValues.name.trim();
    const parsedPrice = Number(formValues.price);
    const parsedExtraShot = Number(formValues.extraShotPrice || "0");

    if (!trimmedName) {
      setFormError("Nama menu wajib diisi.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError("Harga menu harus lebih besar dari 0.");
      return;
    }
    if (!Number.isFinite(parsedExtraShot) || parsedExtraShot < 0) {
      setFormError("Harga extra shot tidak boleh negatif.");
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setFeedback(null);

    try {
      const payload: CreateMenuItemInput = {
        name: trimmedName,
        category: formValues.category,
        price: Math.round(parsedPrice),
        description: formValues.description.trim(),
        image: formValues.image.trim() || undefined,
        tag: formValues.tag === "" ? null : formValues.tag,
        available: formValues.available,
        customizable: formValues.customizable,
        extraShotPrice: formValues.customizable
          ? Math.round(parsedExtraShot)
          : 0,
      };

      const url = editingItem ? `/api/menu/${editingItem.id}` : "/api/menu";
      const method = editingItem ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal menyimpan data menu.");
      }

      await onMenuChanged();
      setModalOpen(false);
      setFeedback({
        type: "success",
        message: editingItem
          ? `Perubahan pada "${trimmedName}" berhasil disimpan.`
          : `Menu baru "${trimmedName}" berhasil ditambahkan ke katalog.`,
      });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan menu."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/menu/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Gagal menghapus menu.");
      }
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      await onMenuChanged();
      setFeedback({
        type: "success",
        message: `Menu "${deletedName}" telah dihapus dari katalog.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat menghapus menu.",
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-24 animate-pulse rounded-2xl border border-[#DFD9CC] bg-white p-4" />
        <div className="h-72 animate-pulse rounded-2xl border border-[#DFD9CC] bg-white p-4" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar: Search + Add Button + Category Filter */}
      <div className="space-y-4 rounded-2xl border border-[#DFD9CC] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-md">
            <label
              htmlFor="cms-menu-search"
              className="mb-1.5 block text-xs font-semibold text-[#556058]"
            >
              Cari Menu
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#556058]"
                aria-hidden="true"
              />
              <input
                id="cms-menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama kopi, pastry, kategori, atau tag..."
                className="w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB]/60 py-2.5 pr-3.5 pl-10 text-sm text-[#1E2822] placeholder:text-[#556058]/70 focus:border-[#A86420] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#A86420] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#8C5117]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Menu</span>
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("Semua")}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              selectedCategory === "Semua"
                ? "bg-[#1E2822] text-white"
                : "border border-[#DFD9CC] bg-[#F5F2EB] text-[#1E2822] hover:border-[#A86420]"
            }`}
          >
            Semua ({menuItems.length})
          </button>
          {MENU_CATEGORIES.map((category) => {
            const count = menuItems.filter(
              (item) => item.category === category
            ).length;
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#1E2822] text-white"
                    : "border border-[#DFD9CC] bg-[#F5F2EB] text-[#1E2822] hover:border-[#A86420]"
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className="rounded-lg p-1 hover:bg-black/5"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Menu Table / List */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DFD9CC] bg-white px-6 py-14 text-center">
          <UtensilsCrossed
            className="h-10 w-10 text-[#556058]/50"
            aria-hidden="true"
          />
          <p className="mt-3 text-base font-bold text-[#1E2822]">
            Tidak ada menu yang cocok
          </p>
          <p className="mt-1 text-xs text-[#556058]">
            Coba ubah kata kunci pencarian atau tambahkan item menu baru.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("Semua");
              }}
              className="rounded-xl border border-[#DFD9CC] px-3.5 py-2 text-xs font-semibold text-[#1E2822] hover:border-[#A86420]"
            >
              Reset Filter
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A86420] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#8C5117]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Menu</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#DFD9CC] bg-white">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DFD9CC] bg-[#F5F2EB]/80 text-[11px] font-semibold tracking-wider text-[#556058] uppercase">
                  <th className="px-5 py-3.5">Menu</th>
                  <th className="px-4 py-3.5">Kategori</th>
                  <th className="px-4 py-3.5">Harga</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DFD9CC]">
                {filteredItems.map((item) => {
                  const isToggling = togglingId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-[#F5F2EB]/50"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={item.image}
                            alt={item.name}
                            width={48}
                            height={48}
                            className="h-12 w-12 shrink-0 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] object-cover"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-[#1E2822]">
                                {item.name}
                              </p>
                              {item.tag && (
                                <span className="rounded-full bg-[#A86420]/10 px-2 py-0.5 text-[10px] font-bold text-[#A86420]">
                                  {item.tag}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-[#556058]">
                              {item.description || "Tanpa deskripsi"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-lg border border-[#DFD9CC] bg-[#F5F2EB] px-2.5 py-1 text-xs font-medium text-[#1E2822]">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-sm font-bold text-[#1E2822]">
                          {formatIDR(item.price)}
                        </p>
                        {item.customizable && item.extraShotPrice > 0 && (
                          <p className="text-[11px] text-[#556058]">
                            Extra shot +{formatIDR(item.extraShotPrice)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.available}
                          disabled={isToggling}
                          onClick={() => void handleToggleAvailability(item)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                            item.available
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                              : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              item.available ? "bg-emerald-500" : "bg-red-500"
                            }`}
                            aria-hidden="true"
                          />
                          <span>{item.available ? "Tersedia" : "Habis"}</span>
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`Edit menu ${item.name}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#DFD9CC] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1E2822] transition hover:border-[#A86420] hover:text-[#A86420]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Hapus menu ${item.name}`}
                            className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <ul className="divide-y divide-[#DFD9CC] md:hidden">
            {filteredItems.map((item) => {
              const isToggling = togglingId === item.id;
              return (
                <li key={item.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      width={56}
                      height={56}
                      className="h-14 w-14 shrink-0 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-bold text-[#1E2822]">
                          {item.name}
                        </p>
                        {item.tag && (
                          <span className="rounded-full bg-[#A86420]/10 px-2 py-0.5 text-[10px] font-bold text-[#A86420]">
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[#556058]">
                        {item.category}
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-[#1E2822]">
                        {formatIDR(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#DFD9CC] pt-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.available}
                      disabled={isToggling}
                      onClick={() => void handleToggleAvailability(item)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                        item.available
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-red-200 bg-red-50 text-red-700"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          item.available ? "bg-emerald-500" : "bg-red-500"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.available ? "Tersedia" : "Habis"}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        aria-label={`Edit menu ${item.name}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#DFD9CC] px-2.5 py-1.5 text-xs font-semibold text-[#1E2822]"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Hapus menu ${item.name}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !submitting) {
              setModalOpen(false);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#DFD9CC] bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#DFD9CC] bg-white px-5 py-4">
              <div>
                <h2
                  id="menu-modal-title"
                  className="text-base font-bold text-[#1E2822]"
                >
                  {editingItem ? "Edit Item Menu" : "Tambah Menu Baru"}
                </h2>
                <p className="text-xs text-[#556058]">
                  Perubahan otomatis tersinkronisasi ke halaman Menu, Order, dan
                  POS.
                </p>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal menu"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFD9CC] text-[#556058] hover:bg-[#F5F2EB] hover:text-[#1E2822]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveMenu} className="space-y-4 p-5">
              {formError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="menu-form-name"
                    className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
                  >
                    Nama Menu
                  </label>
                  <input
                    id="menu-form-name"
                    type="text"
                    required
                    value={formValues.name}
                    onChange={(e) =>
                      setFormValues({ ...formValues, name: e.target.value })
                    }
                    placeholder="Contoh: Kopi Susu Layung"
                    className="w-full rounded-xl border border-[#DFD9CC] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="menu-form-category"
                    className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
                  >
                    Kategori
                  </label>
                  <select
                    id="menu-form-category"
                    value={formValues.category}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        category: e.target.value as MenuCategory,
                      })
                    }
                    className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
                  >
                    {MENU_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="menu-form-price"
                    className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
                  >
                    Harga (IDR)
                  </label>
                  <input
                    id="menu-form-price"
                    type="number"
                    min={1000}
                    step={500}
                    required
                    value={formValues.price}
                    onChange={(e) =>
                      setFormValues({ ...formValues, price: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#DFD9CC] px-3.5 py-2.5 font-mono text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="menu-form-tag"
                    className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
                  >
                    Tag Sorotan
                  </label>
                  <select
                    id="menu-form-tag"
                    value={formValues.tag}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        tag: e.target.value as MenuTagOption,
                      })
                    }
                    className="w-full rounded-xl border border-[#DFD9CC] bg-white px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
                  >
                    {TAG_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="menu-form-extrashot"
                    className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
                  >
                    Harga Extra Shot (IDR)
                  </label>
                  <input
                    id="menu-form-extrashot"
                    type="number"
                    min={0}
                    step={500}
                    disabled={!formValues.customizable}
                    value={formValues.extraShotPrice}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        extraShotPrice: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#DFD9CC] px-3.5 py-2.5 font-mono text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none disabled:bg-[#F5F2EB] disabled:text-[#556058]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="menu-form-description"
                    className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
                  >
                    Deskripsi Singkat
                  </label>
                  <textarea
                    id="menu-form-description"
                    rows={3}
                    value={formValues.description}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        description: e.target.value,
                      })
                    }
                    placeholder="Jelaskan profil rasa, bahan utama, atau rekomendasi penyajian..."
                    className="w-full rounded-xl border border-[#DFD9CC] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="menu-form-image"
                    className="mb-1.5 block text-xs font-semibold text-[#1E2822]"
                  >
                    URL Foto Menu (Opsional)
                  </label>
                  <input
                    id="menu-form-image"
                    type="text"
                    value={formValues.image}
                    onChange={(e) =>
                      setFormValues({ ...formValues, image: e.target.value })
                    }
                    placeholder="https://... atau /images/..."
                    className="w-full rounded-xl border border-[#DFD9CC] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB]/60 p-3.5">
                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#1E2822]">
                  <input
                    type="checkbox"
                    checked={formValues.available}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        available: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#A86420]"
                  />
                  <span>Tersedia untuk dipesan pelanggan dan kasir</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#1E2822]">
                  <input
                    type="checkbox"
                    checked={formValues.customizable}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        customizable: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-[#A86420]"
                  />
                  <span>Aktifkan kustomisasi (Hot/Iced, Gula, Extra Shot)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#DFD9CC] pt-4">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#DFD9CC] px-4 py-2.5 text-xs font-semibold text-[#1E2822] hover:bg-[#F5F2EB]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-[#A86420] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#8C5117] disabled:opacity-60"
                >
                  {submitting
                    ? "Menyimpan..."
                    : editingItem
                    ? "Simpan Perubahan"
                    : "Tambahkan Menu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-menu-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setDeleteTarget(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-[#DFD9CC] bg-white p-5 shadow-2xl">
            <h2
              id="delete-menu-title"
              className="text-base font-bold text-[#1E2822]"
            >
              Hapus Item Menu?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#556058]">
              Anda yakin ingin menghapus{" "}
              <span className="font-semibold text-[#1E2822]">
                {deleteTarget.name}
              </span>
              ? Item ini akan langsung hilang dari katalog publik, QR order
              meja, dan kasir POS.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#DFD9CC] px-4 py-2 text-xs font-semibold text-[#1E2822] hover:bg-[#F5F2EB]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Menghapus..." : "Ya, Hapus Menu"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
