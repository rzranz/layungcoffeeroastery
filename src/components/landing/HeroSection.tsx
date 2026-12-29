import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";

export function HeroSection() {
  return (
    <section
      id="beranda"
      className="relative flex min-h-screen w-full items-end overflow-hidden bg-[#1E2822] pt-28 pb-14 text-white sm:pb-20"
    >
      <img
        src="/images/layung/lt1-semi-outdoor.jpg"
        alt="Tampak depan Layung Coffee & Roastery di Jl. Golf Raya No. A3, Arcamanik, Bandung"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#1E2822] via-[#1E2822]/45 to-[#1E2822]/35"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col gap-8">
          <p className="inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
            <MapPin className="h-3.5 w-3.5 text-[#E3A857]" aria-hidden="true" />
            JL. GOLF RAYA NO. A3, ARCAMANIK · BUKA 07.00 - 22.00 WIB
          </p>

          <h1 className="font-display text-[clamp(4.25rem,13vw,10.5rem)] leading-[0.88] font-extrabold uppercase tracking-tight text-white">
            LAYUNG
            <br />
            COFFEE
          </h1>

          <div className="grid grid-cols-1 items-end gap-8 border-t border-white/15 pt-7 md:grid-cols-12">
            <div className="space-y-3 md:col-span-7">
              <p className="max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
                Specialty coffee roastery dan ruang seduh harian di Arcamanik, Bandung.
                Disangrai dalam batch kecil dari biji Jawa Barat pilihan, siap menemani
                kerja fokus hingga santai sore.
              </p>
              <p className="font-mono text-xs tracking-wide text-white/65">
                Pemesanan langsung dari meja tersedia dengan scan QR code di setiap meja saat berkunjung.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:col-span-5 md:justify-end">
              <Link
                href="/menu"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#A86420] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8C5117]"
              >
                Lihat Semua Menu
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/events"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#1E2822]"
              >
                Reservasi Event
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
