import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CONTACT_ROWS, STORE_INFO } from "@/constants/landing";

export function ContactFooterSection() {
  return (
    <footer className="border-t border-[#DFD9CC] bg-[#1E2822] pt-20 pb-10 text-white">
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
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E3A857]">
                HUBUNGI &amp; KUNJUNGI KAMI
              </p>
              <h2 className="mt-2 font-display text-3xl leading-[1.05] font-extrabold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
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
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E3A857] transition-colors hover:text-white"
                  >
                    {row.actionLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={row.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E3A857] transition-colors hover:text-white"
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
          className="mt-14 flex flex-col items-center overflow-hidden select-none text-center"
        >
          <img
            src="/images/layung-logo.jpg"
            alt=""
            width={160}
            height={160}
            className="mb-4 h-24 w-24 object-contain grayscale invert contrast-200 brightness-125 mix-blend-screen opacity-[0.06] sm:h-32 sm:w-32 md:h-40 md:w-40"
          />
          <p className="font-display text-[clamp(2.5rem,10vw,8rem)] leading-[0.9] font-extrabold uppercase tracking-tight text-white/[0.06]">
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
            <Link href="/career" className="transition-colors hover:text-white">
              Karir
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
