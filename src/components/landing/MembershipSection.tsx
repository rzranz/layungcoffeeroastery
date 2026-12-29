"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Coffee, Gift, Sparkles } from "lucide-react";

const TOTAL_STAMPS = 8;

export function MembershipSection() {
  const [stamps, setStamps] = useState<number>(5);

  const handleToggleStamp = (index: number) => {
    const clickedCount = index + 1;
    setStamps((prev) => (prev === clickedCount ? Math.max(0, clickedCount - 1) : clickedCount));
  };

  const remaining = Math.max(0, TOTAL_STAMPS - stamps);

  return (
    <section className="bg-[#F7F5F2] pb-20 sm:pb-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="overflow-hidden rounded-[2rem] bg-[#161514] p-7 text-white sm:p-10 lg:p-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D95B26]/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#D95B26]">
                <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                LAYUNG SUNSET MEMBER
              </span>
              <h2 className="mt-4 font-display text-5xl leading-[0.94] font-extrabold uppercase tracking-tight text-white sm:text-6xl">
                KUMPULKAN STEMPEL, DAPATKAN GIFT SPESIAL.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                Setiap pembelian minuman di Layung Coffee berhadiah 1 stempel digital.
                Kumpulkan 8 stempel untuk menukar 1 minuman Signature gratis atau
                potongan harga biji kopi roast beans pilihan.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/order"
                  className="inline-flex items-center gap-2 rounded-full bg-[#D95B26] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#BF4C1C]"
                >
                  Mulai Pesan &amp; Kumpulkan
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <span className="font-mono text-xs text-white/55">
                  Klik stempel di kartu untuk simulasi
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#2A2521] via-[#1E1C1A] to-[#D95B26]/30 p-6 shadow-2xl sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D95B26]">
                      LAYUNG SUNSET CARD
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold uppercase tracking-wider text-white">
                      LOYALTY PASS
                    </p>
                  </div>
                  <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs font-semibold text-white">
                    {stamps}/{TOTAL_STAMPS} STAMP
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-4 gap-3">
                  {Array.from({ length: TOTAL_STAMPS }).map((_, idx) => {
                    const filled = idx < stamps;
                    const isRewardSlot = idx === TOTAL_STAMPS - 1;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleToggleStamp(idx)}
                        aria-label={`Stempel ke-${idx + 1}${filled ? " terisi" : " kosong"}`}
                        aria-pressed={filled}
                        className={`flex aspect-square flex-col items-center justify-center rounded-2xl border transition-all ${
                          filled
                            ? "border-[#D95B26] bg-[#D95B26] text-white shadow-md"
                            : "border-dashed border-white/25 bg-[#161514]/50 text-white/45 hover:border-white/50 hover:text-white/80"
                        }`}
                      >
                        {isRewardSlot ? (
                          <Sparkles className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Coffee className="h-5 w-5" aria-hidden="true" />
                        )}
                        <span className="mt-1 font-mono text-[10px] font-semibold">
                          {isRewardSlot ? "GIFT" : `0${idx + 1}`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4 text-xs">
                  <span className="text-white/75">
                    {remaining === 0
                      ? "Selamat! Hadiah 1 Kopi Susu Layung siap ditukar di bar."
                      : `${remaining} stempel lagi untuk gratis 1 minuman Signature.`}
                  </span>
                  <span className="font-mono text-white/50">BDG-2022</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
