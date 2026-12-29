"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Coffee,
  Menu,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { MENU_CATEGORIES } from "@/constants/menu";
import { STORE_INFO } from "@/constants/landing";
import { formatIDR } from "@/lib/format";
import type { MenuCategory, MenuItem } from "@/types";

export function FullMenuClient() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | "All">(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const fetchMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/menu", { cache: "no-store" });
      const data = (await response.json()) as {
        items?: MenuItem[];
        error?: string;
      };
      if (!response.ok || !Array.isArray(data.items)) {
        throw new Error(data.error || "Gagal memuat daftar menu dari server.");
      }
      setItems(data.items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat memuat daftar menu."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMenu();
  }, [fetchMenu]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: items.length };
    for (const category of MENU_CATEGORIES) {
      counts[category] = items.filter((item) => item.category === category).length;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!keyword) return true;
      return (
        item.name.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword) ||
        (item.tag ? item.tag.toLowerCase().includes(keyword) : false)
      );
    });
  }, [items, selectedCategory, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F7F5F2] text-[#161514]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E1DA] bg-[#F7F5F2]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5"
            aria-label="Kembali ke Beranda Layung Coffee"
          >
            <img
              src="/images/layung-logo.jpg"
              alt="Logo Layung Coffee Roastery"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full border border-[#E6E1DA] object-cover"
            />
            <div>
              <span className="block font-display text-2xl leading-none font-extrabold uppercase tracking-wider text-[#161514]">
                LAYUNG
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-[#6B655F]">
                Menu Lengkap
              </span>
            </div>
          </Link>

          <nav
            aria-label="Navigasi Halaman Menu"
            className="hidden items-center gap-1 lg:flex"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-[#6B655F] transition-colors hover:bg-[#161514]/5 hover:text-[#161514]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Beranda
            </Link>
            <Link
              href="/events"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-[#6B655F] transition-colors hover:bg-[#161514]/5 hover:text-[#161514]"
            >
              Event &amp; Venue
            </Link>
            <Link
              href="/order"
              className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-[#D95B26] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#BF4C1C]"
            >
              Pesan Meja
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileNavOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E6E1DA] bg-white text-[#161514] lg:hidden"
          >
            {mobileNavOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="border-t border-[#E6E1DA] bg-[#F7F5F2] px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              <Link
                href="/"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#161514] hover:bg-[#161514]/5"
              >
                Beranda
              </Link>
              <Link
                href="/events"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#161514] hover:bg-[#161514]/5"
              >
                Event &amp; Reservasi Ruang
              </Link>
            </div>
            <div className="mt-3 border-t border-[#E6E1DA] pt-3">
              <Link
                href="/order"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#D95B26] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Pesan Meja
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
        {/* Editorial Intro */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E6E1DA] pb-10 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D95B26]">
              LAYUNG COFFEE ROASTERY · ARCAMANIK
            </p>
            <h1 className="mt-3 font-display text-5xl leading-[0.92] font-extrabold uppercase tracking-tight text-[#161514] sm:text-6xl lg:text-7xl">
              DAFTAR MENU LENGKAP.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#6B655F] sm:text-base">
              Seluruh sajian bar seduh, minuman non-kopi, dessert, makanan berat,
              hingga biji kopi sangrai kami tampilkan secara langsung sesuai
              ketersediaan harian di Layung.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void fetchMenu()}
              className="inline-flex items-center gap-2 rounded-full border border-[#E6E1DA] bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#161514] transition-colors hover:border-[#161514]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Muat Ulang
            </button>
            <Link
              href="/order"
              className="inline-flex items-center gap-2 rounded-full bg-[#161514] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#D95B26]"
            >
              Pesan dari Meja
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Search & Category Filter Controls */}
        <section aria-label="Pencarian dan Filter Menu" className="mt-8 space-y-5">
          <div className="max-w-md">
            <label
              htmlFor="menu-search"
              className="block text-xs font-bold uppercase tracking-wider text-[#6B655F]"
            >
              Cari Menu atau Rasa
            </label>
            <div className="relative mt-2">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#6B655F]"
                aria-hidden="true"
              />
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Contoh: Kopi Susu, Tiramisu, V60, Pizza..."
                className="w-full rounded-full border border-[#E6E1DA] bg-white py-3 pr-11 pl-11 text-sm text-[#161514] placeholder:text-[#6B655F]/70 focus:border-[#161514] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="absolute top-1/2 right-3 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#6B655F] transition-colors hover:bg-[#F7F5F2] hover:text-[#161514]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter kategori menu"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === "All"}
              onClick={() => setSelectedCategory("All")}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                selectedCategory === "All"
                  ? "bg-[#161514] text-white"
                  : "border border-[#E6E1DA] bg-white text-[#6B655F] hover:border-[#161514] hover:text-[#161514]"
              }`}
            >
              Semua ({categoryCounts.All ?? 0})
            </button>
            {MENU_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    active
                      ? "bg-[#161514] text-white"
                      : "border border-[#E6E1DA] bg-white text-[#6B655F] hover:border-[#161514] hover:text-[#161514]"
                  }`}
                >
                  {category} ({categoryCounts[category] ?? 0})
                </button>
              );
            })}
          </div>
        </section>

        {/* Loading State */}
        {loading && (
          <div
            aria-busy="true"
            aria-label="Memuat daftar menu"
            className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-3xl border border-[#E6E1DA] bg-white"
              >
                <div className="aspect-[4/3] w-full animate-pulse bg-[#ECE7E0]" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-24 animate-pulse rounded bg-[#ECE7E0]" />
                  <div className="h-6 w-3/4 animate-pulse rounded bg-[#ECE7E0]" />
                  <div className="h-3 w-full animate-pulse rounded bg-[#ECE7E0]" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-[#ECE7E0]" />
                  <div className="flex items-center justify-between border-t border-[#E6E1DA] pt-4">
                    <div className="h-4 w-20 animate-pulse rounded bg-[#ECE7E0]" />
                    <div className="h-8 w-24 animate-pulse rounded-full bg-[#ECE7E0]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-red-200 bg-white px-6 py-14 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold uppercase text-[#161514]">
              Gagal Memuat Daftar Menu
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#6B655F]">{error}</p>
            <button
              type="button"
              onClick={() => void fetchMenu()}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#161514] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#D95B26]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Coba Lagi
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredItems.length === 0 && (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-[#E6E1DA] bg-white px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F7F5F2] text-[#D95B26]">
              <Coffee className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold uppercase text-[#161514]">
              Menu Tidak Ditemukan
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#6B655F]">
              Tidak ada menu yang cocok dengan kategori atau kata kunci pencarian
              Anda saat ini.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 rounded-full bg-[#161514] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#D95B26]"
            >
              Tampilkan Semua Menu
            </button>
          </div>
        )}

        {/* Menu Grid */}
        {!loading && !error && filteredItems.length > 0 && (
          <>
            <p className="mt-8 font-mono text-xs uppercase tracking-widest text-[#6B655F]">
              Menampilkan {filteredItems.length} dari {items.length} menu
            </p>

            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredItems.map((item) => {
                const isSoldOut = !item.available;
                return (
                  <article
                    key={item.id}
                    className={`group flex flex-col overflow-hidden rounded-3xl border border-[#E6E1DA] bg-white transition-shadow ${
                      isSoldOut ? "opacity-80" : "hover:shadow-md"
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE7E0]">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className={`h-full w-full object-cover transition-transform duration-500 ${
                          isSoldOut
                            ? "grayscale"
                            : "group-hover:scale-105"
                        }`}
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {isSoldOut ? (
                          <span className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                            Habis
                          </span>
                        ) : (
                          item.tag && (
                            <span className="rounded-full bg-[#161514]/88 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                              {item.tag}
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-[#6B655F]">
                        {item.category}
                      </span>
                      <h2 className="mt-1 font-display text-2xl leading-tight font-bold uppercase tracking-tight text-[#161514]">
                        {item.name}
                      </h2>
                      <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-[#6B655F]">
                        {item.description}
                      </p>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E6E1DA] pt-4">
                        <span className="font-mono text-sm font-bold text-[#161514]">
                          {formatIDR(item.price)}
                        </span>
                        {isSoldOut ? (
                          <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700">
                            Habis
                          </span>
                        ) : (
                          <Link
                            href={`/order?highlight=${item.id}`}
                            className="inline-flex items-center gap-1 rounded-full bg-[#F7F5F2] px-3.5 py-1.5 text-xs font-semibold text-[#161514] transition-colors hover:bg-[#D95B26] hover:text-white"
                          >
                            Pesan Menu
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>

      {/* Compact Footer */}
      <footer className="mt-12 border-t border-[#E6E1DA] bg-[#161514] py-8 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-white/60 sm:flex-row sm:px-6">
          <p>
            {STORE_INFO.brandFullName} · {STORE_INFO.district} ·{" "}
            {STORE_INFO.hoursShort}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5 font-mono uppercase tracking-wider">
            <Link href="/" className="transition-colors hover:text-white">
              Beranda
            </Link>
            <Link href="/events" className="transition-colors hover:text-white">
              Event
            </Link>
            <Link href="/order" className="transition-colors hover:text-white">
              Pesan Meja
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
