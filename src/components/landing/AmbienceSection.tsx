"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AMBIENCE_SPACES } from "@/constants/landing";

export function AmbienceSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = AMBIENCE_SPACES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? AMBIENCE_SPACES.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === AMBIENCE_SPACES.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <section id="suasana" className="bg-[#1E2822] py-20 text-white sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E3A857]">
              SUASANA &amp; RUANG LAYUNG
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.05] font-extrabold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
              PILIH SUDUT FAVORITMU.
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-display text-3xl leading-none font-extrabold text-white sm:text-4xl">
              {current.number}
              <span className="text-2xl font-semibold text-white/35">
                /0{AMBIENCE_SPACES.length}
              </span>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Ruang sebelumnya"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#2B3830] text-white transition-colors hover:border-[#E3A857] hover:bg-[#E3A857]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Ruang berikutnya"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#2B3830] text-white transition-colors hover:border-[#E3A857] hover:bg-[#E3A857]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="relative overflow-hidden rounded-3xl bg-[#2B3830] lg:col-span-8">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={current.image}
                alt={current.title}
                className="h-full w-full object-cover transition-transform duration-500"
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E2822] via-[#1E2822]/80 to-transparent p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E3A857]">
                <span>{current.subtitle}</span>
                <span aria-hidden="true">·</span>
                <span className="text-white/75">{current.capacity}</span>
              </div>
              <h3 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
                {current.title}
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">
                {current.description}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-4 lg:grid-cols-1">
            {AMBIENCE_SPACES.map((space, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isActive}
                  className={`group flex items-center gap-3.5 rounded-2xl border p-3 text-left transition-colors ${
                    isActive
                      ? "border-[#E3A857] bg-[#2B3830]"
                      : "border-white/10 bg-[#1B1917] hover:border-white/25"
                  }`}
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#1E2822]">
                    <img
                      src={space.image}
                      alt={space.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span
                      className={`font-mono text-xs ${
                        isActive ? "text-[#E3A857]" : "text-white/45"
                      }`}
                    >
                      {space.number}
                    </span>
                    <p className="truncate font-display text-xl font-bold uppercase tracking-tight text-white">
                      {space.title}
                    </p>
                    <p className="truncate text-xs text-white/60">
                      {space.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
