import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ABOUT_HIGHLIGHTS } from "@/constants/landing";

export function AboutSection() {
  return (
    <section
      id="tentang"
      className="border-b border-[#E6E1DA] bg-[#F7F5F2] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D95B26]">
              TENTANG LAYUNG COFFEE · EST. 2022 · ARCAMANIK, BANDUNG
            </p>
            <h2 className="mt-4 font-display text-5xl leading-[0.95] font-extrabold uppercase tracking-tight text-[#161514] sm:text-6xl lg:text-7xl">
              TEMPAT NGOPI ENAK, NONGKRONG &amp; KERJA NYAMAN.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-6 lg:col-span-5">
            <p className="text-base leading-relaxed text-[#6B655F]">
              Berawal dari kecintaan pada cahaya senja Bandung Timur, Layung Coffee
              hadir sebagai kedai sekaligus roastery independen. Kami meracik kopi
              harian yang ramah di lidah tanpa mengurangi karakter asli biji kopi
              petani lokal.
            </p>
            <Link
              href="/menu"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#161514] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C84E1B]"
            >
              Lihat Daftar Menu
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-0 border-t border-[#E6E1DA] lg:grid-cols-4">
          {ABOUT_HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.label}
              className={`flex flex-col justify-between py-7 sm:px-6 ${
                idx === 0 ? "sm:pl-0" : ""
              } ${
                idx < ABOUT_HIGHLIGHTS.length - 1
                  ? "border-b border-[#E6E1DA] lg:border-r lg:border-b-0"
                  : ""
              }`}
            >
              <span className="font-mono text-xs uppercase tracking-widest text-[#6B655F]">
                0{idx + 1} / {item.label}
              </span>
              <p className="mt-4 font-display text-3xl font-bold uppercase tracking-tight text-[#161514]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
