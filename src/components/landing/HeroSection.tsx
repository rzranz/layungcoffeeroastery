"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";

export function HeroSection() {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // 1. Deep background aperture opens from a centered portal to full-bleed viewport
  const portalClipPath = useTransform(
    scrollYProgress,
    [0.06, 0.58],
    ["inset(26% 14% round 28px)", "inset(0% 0% round 0px)"]
  );
  const portalOpacity = useTransform(scrollYProgress, [0.04, 0.24], [0, 1]);
  const photoScale = useTransform(scrollYProgress, [0.06, 0.72], [1.14, 1]);

  // 2. Opening minimalist "kalatemukamu." on light canvas fades & drifts upward as portal opens
  const introWordmarkOpacity = useTransform(scrollYProgress, [0.18, 0.42], [1, 0]);
  const introWordmarkY = useTransform(scrollYProgress, [0.08, 0.45], [0, -56]);
  const introWordmarkScale = useTransform(scrollYProgress, [0.08, 0.45], [1, 0.92]);
  const scrollHintOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);

  // 3. Revealed hero "kalatemukamu." + supporting content settle inside the opened deep background
  const heroWordmarkOpacity = useTransform(scrollYProgress, [0.38, 0.62], [0, 1]);
  const heroWordmarkY = useTransform(scrollYProgress, [0.38, 0.65], [40, 0]);
  const heroDetailsOpacity = useTransform(scrollYProgress, [0.55, 0.78], [0, 1]);
  const heroDetailsY = useTransform(scrollYProgress, [0.55, 0.78], [24, 0]);

  if (prefersReducedMotion) {
    return (
      <section
        id="beranda"
        className="relative flex min-h-[100dvh] w-full items-end overflow-hidden bg-[#1E2822] pt-28 pb-16 text-white sm:pb-20"
      >
        <img
          src="/images/layung/lt1-semi-outdoor.jpg"
          alt="Tampak depan Layung Coffee & Roastery di Jl. Golf Raya No. A3, Arcamanik, Bandung"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1E2822] via-[#1E2822]/55 to-[#1E2822]/35"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6">
          <p className="inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/85">
            <MapPin className="h-3.5 w-3.5 text-[#E3A857]" aria-hidden="true" />
            JL. GOLF RAYA NO. A3, ARCAMANIK · BUKA 07.00 - 22.00 WIB
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,9vw,6.25rem)] leading-[0.98] font-extrabold tracking-[-0.03em] text-white">
            kalatemukamu<span className="text-[#E3A857]">.</span>
          </h1>
          <div className="mt-8 grid grid-cols-1 items-end gap-8 border-t border-white/15 pt-7 md:grid-cols-12">
            <div className="space-y-3 md:col-span-7">
              <p className="max-w-[54ch] text-base leading-relaxed text-white/85 sm:text-lg">
                Layung Coffee Roastery, ruang seduh harian di Arcamanik, Bandung.
                Disangrai dalam batch kecil dari biji Jawa Barat pilihan, siap
                menemani kerja fokus hingga santai sore.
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
      </section>
    );
  }

  return (
    <section
      id="beranda"
      ref={containerRef}
      className="relative h-[220vh] w-full bg-[#F5F2EB]"
    >
      <div className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#F5F2EB]">
        {/* Stage 1: Pure Minimalist Opening Wordmark on Warm Plaster Canvas */}
        <motion.div
          style={{
            opacity: introWordmarkOpacity,
            y: introWordmarkY,
            scale: introWordmarkScale,
          }}
          className="relative z-10 flex w-full max-w-6xl flex-col items-center justify-center px-5 text-center sm:px-6"
        >
          <p className="font-display text-[clamp(2.25rem,8.5vw,6.25rem)] leading-none font-extrabold tracking-[-0.03em] text-[#1E2822]">
            kalatemukamu<span className="text-[#A86420]">.</span>
          </p>
        </motion.div>

        {/* Quiet Scroll Cue */}
        <motion.div
          style={{ opacity: scrollHintOpacity }}
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-8 left-0 z-10 flex flex-col items-center gap-2 text-[#556058]"
        >
          <span className="font-mono text-[11px] tracking-[0.2em] uppercase">
            Gulir ke bawah
          </span>
          <ArrowDown className="h-4 w-4 animate-bounce text-[#8F5318]" />
        </motion.div>

        {/* Stage 2 & 3: Deep Background Aperture that Opens on Scroll */}
        <motion.div
          style={{
            clipPath: portalClipPath,
            opacity: portalOpacity,
          }}
          className="absolute inset-0 z-20 overflow-hidden bg-[#1E2822]"
        >
          <motion.img
            style={{ scale: photoScale }}
            src="/images/layung/lt1-semi-outdoor.jpg"
            alt="Tampak depan Layung Coffee & Roastery di Jl. Golf Raya No. A3, Arcamanik, Bandung"
            fetchPriority="high"
            className="h-full w-full object-cover object-center will-change-transform"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1E2822] via-[#1E2822]/55 to-[#1E2822]/35"
          />

          {/* Hero Content Settling Inside Opened Deep Background */}
          <div className="absolute inset-0 flex items-end pt-24 pb-10 sm:pb-16">
            <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
              <motion.div
                style={{
                  opacity: heroWordmarkOpacity,
                  y: heroWordmarkY,
                }}
                className="flex flex-col gap-4"
              >
                <p className="inline-flex w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85 sm:text-xs">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-[#E3A857]"
                    aria-hidden="true"
                  />
                  <span>
                    JL. GOLF RAYA NO. A3, ARCAMANIK · BUKA 07.00 - 22.00 WIB
                  </span>
                </p>

                <h1 className="font-display text-[clamp(2.25rem,8.5vw,6.25rem)] leading-[0.98] font-extrabold tracking-[-0.03em] text-white">
                  kalatemukamu<span className="text-[#E3A857]">.</span>
                </h1>
              </motion.div>

              <motion.div
                style={{
                  opacity: heroDetailsOpacity,
                  y: heroDetailsY,
                }}
                className="mt-6 grid grid-cols-1 items-end gap-6 border-t border-white/15 pt-6 sm:mt-8 sm:gap-8 sm:pt-7 md:grid-cols-12"
              >
                <div className="space-y-2.5 md:col-span-7">
                  <p className="max-w-[54ch] text-sm leading-relaxed text-white/85 sm:text-base lg:text-lg">
                    Layung Coffee Roastery, ruang seduh harian di Arcamanik,
                    Bandung. Disangrai dalam batch kecil dari biji Jawa Barat
                    pilihan, siap menemani kerja fokus hingga santai sore.
                  </p>
                  <p className="font-mono text-[11px] tracking-wide text-white/65 sm:text-xs">
                    Pemesanan langsung dari meja tersedia dengan scan QR code di
                    setiap meja saat berkunjung.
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
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
