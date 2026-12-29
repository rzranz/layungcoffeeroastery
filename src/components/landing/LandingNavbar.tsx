"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { LANDING_NAV_LINKS } from "@/constants/landing";

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <nav
        aria-label="Navigasi Utama"
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border px-4 py-2.5 transition-colors duration-300 sm:px-6 ${
          scrolled
            ? "border-[#E6E1DA] bg-[#F7F5F2]/92 text-[#161514] shadow-sm backdrop-blur-md"
            : "border-white/15 bg-[#161514]/70 text-white backdrop-blur-md"
        }`}
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-2"
          aria-label="Layung Coffee Beranda"
        >
          <img
            src="/images/layung-logo.jpg"
            alt="Logo Layung Coffee Roastery"
            width={34}
            height={34}
            className="h-8 w-8 rounded-full border border-white/20 object-cover"
          />
          <span className="font-display text-2xl font-extrabold uppercase tracking-wider">
            LAYUNG
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {LANDING_NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                scrolled
                  ? "text-[#161514]/80 hover:bg-[#161514]/5 hover:text-[#161514]"
                  : "text-white/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/order"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#C84E1B] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#AD4114]"
          >
            Pesan dari Meja
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={mobileOpen}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors md:hidden ${
            scrolled
              ? "border-[#E6E1DA] bg-white text-[#161514]"
              : "border-white/20 bg-white/10 text-white"
          }`}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-6xl overflow-hidden rounded-3xl border border-[#E6E1DA] bg-[#F7F5F2] p-5 text-[#161514] shadow-xl md:hidden">
          <div className="flex flex-col gap-1">
            {LANDING_NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-semibold text-[#161514] transition-colors hover:bg-[#161514]/5"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 border-t border-[#E6E1DA] pt-4">
            <Link
              href="/order"
              onClick={() => setMobileOpen(false)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[#C84E1B] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white"
            >
              Pesan dari Meja
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
