import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CONTACT_ROWS, STORE_INFO } from "@/constants/landing";

export function ContactFooterSection() {
  return (
    <footer className="border-t border-[#E6E1DA] bg-[#161514] pt-20 pb-10 text-white">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex items-start gap-4">
            <img
              src="/images/layung-logo.jpg"
              alt="Logo Layung Coffee Roastery"
              width={56}
              height={56}
              className="mt-1 h-14 w-14 shrink-0 rounded-2xl border border-white/15 object-cover"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D95B26]">
                HUBUNGI &amp; KUNJUNGI KAMI
              </p>
              <h2 className="mt-2 font-display text-5xl leading-[0.95] font-extrabold uppercase tracking-tight text-white sm:text-6xl">
                SAMPAI JUMPA DI BAR LAYUNG.
              </h2>
            </div>
          </div>
          <p className="font-mono text-xs uppercase tracking-widest text-white/50">
            {STORE_INFO.established} · {STORE_INFO.district}
          </p>
        </div>

        <div className="mt-12 border-t border-white/15">
          {CONTACT_ROWS.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-1 items-center gap-3 border-b border-white/15 py-5 sm:grid-cols-12"
            >
              <span className="font-mono text-xs uppercase tracking-widest text-white/50 sm:col-span-3">
                {row.label}
              </span>
              <span className="text-sm font-medium text-white sm:col-span-6 sm:text-base">
                {row.value}
              </span>
              <div className="sm:col-span-3 sm:text-right">
                {row.external ? (
                  <a
                    href={row.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D95B26] transition-colors hover:text-white"
                  >
                    {row.actionLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={row.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D95B26] transition-colors hover:text-white"
                  >
                    {row.actionLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Giant Subtle Watermark */}
        <div
          aria-hidden="true"
          className="mt-14 overflow-hidden select-none text-center"
        >
          <p className="font-display text-[clamp(3.75rem,14vw,11.5rem)] leading-[0.82] font-extrabold uppercase tracking-tight text-white/[0.06]">
            LAYUNG COFFEE
          </p>
        </div>

        {/* Compact Footer Links */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Layung Coffee Roastery. Arcamanik, Bandung.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono uppercase tracking-wider">
            <Link href="/menu" className="transition-colors hover:text-white">
              Menu
            </Link>
            <Link href="/events" className="transition-colors hover:text-white">
              Event
            </Link>
            <Link href="/order" className="transition-colors hover:text-white">
              Pesan Meja
            </Link>
            <Link href="/table/T01" className="transition-colors hover:text-white">
              Demo QR T01
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
