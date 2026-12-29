import Link from "next/link";
import { ArrowUpRight, Flame } from "lucide-react";
import { MENU_ITEMS } from "@/constants/menu";
import { SIGNATURE_SPOTLIGHT } from "@/constants/landing";
import { formatIDR } from "@/lib/format";
import type { MenuItem } from "@/types";

const HIGHLIGHT_MENU_IDS = [
  "menu-cinnamon-moonlight",
  "menu-tiramisu",
  "menu-beans-usa-mountain-200g",
] as const;

const HIGHLIGHT_ITEMS: MenuItem[] = HIGHLIGHT_MENU_IDS.map((id) =>
  MENU_ITEMS.find((item) => item.id === id)
).filter((item): item is MenuItem => Boolean(item));

export function MenuShowcaseSection() {
  return (
    <section id="menu" className="bg-[#F5F2EB] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        {/* Signature Spotlight Card */}
        <div className="overflow-hidden rounded-[2rem] bg-[#181716] p-6 text-white shadow-xl sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A86420]/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#A86420]">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {SIGNATURE_SPOTLIGHT.kicker}
              </span>
              <h2 className="mt-4 font-display text-3xl leading-[1.05] font-extrabold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
                {SIGNATURE_SPOTLIGHT.title}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75">
                {SIGNATURE_SPOTLIGHT.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {SIGNATURE_SPOTLIGHT.notes.map((note) => (
                  <span
                    key={note}
                    className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {note}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={`/order?highlight=${SIGNATURE_SPOTLIGHT.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#A86420] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#8C5117]"
                >
                  Pesan Menu Ini
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <span className="font-mono text-sm text-white/60">
                  Tersedia Hot / Iced · Extra Shot +Rp 6.000
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl bg-[#2B3830]">
                <div className="aspect-[4/4] w-full overflow-hidden">
                  <img
                    src={SIGNATURE_SPOTLIGHT.image}
                    alt={SIGNATURE_SPOTLIGHT.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="absolute right-4 bottom-4 rounded-2xl border border-white/15 bg-[#1E2822]/90 px-4 py-2.5 text-right">
                  <span className="block text-[11px] uppercase tracking-widest text-white/60">
                    Harga Mulai
                  </span>
                  <span className="font-mono text-lg font-bold text-white">
                    {formatIDR(SIGNATURE_SPOTLIGHT.price)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal 3-Item Highlight Strip */}
        <div className="mt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A86420]">
                PILIHAN FAVORIT LAINNYA
              </p>
              <h3 className="mt-2 font-display text-3xl leading-none font-extrabold uppercase tracking-tight text-[#1E2822] sm:text-4xl">
                REKOMENDASI BAR &amp; ROASTERY.
              </h3>
            </div>
            <Link
              href="/menu"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#1E2822] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#A86420]"
            >
              Lihat Semua Menu
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
            {HIGHLIGHT_ITEMS.map((item) => (
              <Link
                key={item.id}
                href={`/order?highlight=${item.id}`}
                className="group flex items-center gap-4 rounded-3xl border border-[#DFD9CC] bg-white p-3.5 transition-all hover:border-[#1E2822]/30 hover:shadow-sm"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#ECE7E0]">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-[#556058]">
                    {item.category}
                  </span>
                  <h4 className="mt-0.5 truncate font-display text-xl font-bold uppercase tracking-tight text-[#1E2822] group-hover:text-[#A86420]">
                    {item.name}
                  </h4>
                  <span className="mt-1 inline-block font-mono text-sm font-bold text-[#1E2822]">
                    {formatIDR(item.price)}
                  </span>
                </div>
                <ArrowUpRight
                  className="mr-1 h-4 w-4 shrink-0 text-[#556058] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A86420]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
