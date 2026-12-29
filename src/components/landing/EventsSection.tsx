"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Sparkles } from "lucide-react";
import { LAYUNG_EVENTS } from "@/constants/landing";

export function EventsSection() {
  const [activeId, setActiveId] = useState<string>(LAYUNG_EVENTS[0].id);

  return (
    <section
      id="event"
      className="border-t border-[#DFD9CC] bg-[#F5F2EB] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A86420]">
              AGENDA KOMUNITAS
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.05] font-extrabold uppercase tracking-tight text-[#1E2822] sm:text-4xl lg:text-5xl">
              EVENT &amp; KESERUAN DI LAYUNG.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#556058]">
            Lebih dari sekadar tempat seduh kopi. Klik tiap kartu untuk melihat jadwal
            cupping, kelas seduh, dan musik senja di Arcamanik.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-3 lg:h-[460px] lg:flex-row">
          {LAYUNG_EVENTS.map((event, idx) => {
            const isExpanded = activeId === event.id;
            return (
              <button
                key={event.id}
                type="button"
                onClick={() => setActiveId(event.id)}
                aria-expanded={isExpanded}
                className={`group relative flex flex-col justify-end overflow-hidden rounded-3xl bg-[#1E2822] text-left text-white transition-all duration-500 ${
                  isExpanded
                    ? "min-h-[300px] lg:min-h-0 lg:flex-[2.6]"
                    : "min-h-[120px] lg:min-h-0 lg:flex-[1]"
                }`}
              >
                <img
                  src={event.image}
                  alt={event.title}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ${
                    isExpanded ? "scale-105 opacity-75" : "scale-100 opacity-50 group-hover:opacity-65"
                  }`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#1E2822] via-[#1E2822]/55 to-transparent"
                />

                <div className="relative z-10 flex h-full w-full flex-col justify-between p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-white/70">
                      0{idx + 1}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${
                        isExpanded
                          ? "bg-[#A86420] text-white"
                          : "border border-white/20 bg-white/10 text-white/85"
                      }`}
                    >
                      {event.tag}
                    </span>
                  </div>

                  <div>
                    <p className="inline-flex items-center gap-1.5 font-mono text-xs text-[#F5F2EB]/80">
                      <Calendar className="h-3.5 w-3.5 text-[#A86420]" aria-hidden="true" />
                      {event.schedule}
                    </p>
                    <h3 className="mt-2 font-display text-3xl leading-none font-extrabold uppercase tracking-tight text-white">
                      {event.title}
                    </h3>
                    {isExpanded && (
                      <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85">
                        {event.summary}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        {/* Venue & Event Booking Callout */}
        <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#1E2822] px-6 py-6 text-white sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A86420]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              RESERVASI RUANG &amp; PRIVATE EVENT
            </p>
            <h3 className="mt-1.5 font-display text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl">
              ADAKAN ACARA KOMUNITAS ATAU CORPORATE DI LAYUNG.
            </h3>
          </div>
          <Link
            href="/events"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#A86420] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#8C5117]"
          >
            Ajukan Acara / Reservasi Ruang
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
