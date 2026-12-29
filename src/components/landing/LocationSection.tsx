import { Clock, MapPin, Navigation, Sparkles } from "lucide-react";
import { LOCATION_AMENITIES, STORE_INFO } from "@/constants/landing";

export function LocationSection() {
  return (
    <section
      id="lokasi"
      className="border-t border-[#DFD9CC] bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A86420]">
              LOKASI &amp; FASILITAS
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.05] font-extrabold uppercase tracking-tight text-[#1E2822] sm:text-4xl lg:text-5xl">
              MAMPIR KE ARCAMANIK, BANDUNG.
            </h2>

            <div className="mt-7 space-y-4 border-y border-[#DFD9CC] py-6">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#A86420]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#556058]">
                    Alamat Kedai &amp; Roastery
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-[#1E2822]">
                    {STORE_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#A86420]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#556058]">
                    Jam Operasional
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#1E2822]">
                    {STORE_INFO.hours}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#556058]">
                <Sparkles className="h-3.5 w-3.5 text-[#A86420]" aria-hidden="true" />
                Fasilitas Tersedia
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {LOCATION_AMENITIES.map((amenity) => (
                  <span
                    key={amenity}
                    className="rounded-full border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 py-1.5 text-xs font-semibold text-[#1E2822]"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <a
                href={STORE_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#1E2822] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#A86420]"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                Buka Google Maps
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[2rem] border border-[#DFD9CC] bg-[#F5F2EB] shadow-sm">
              <iframe
                title="Peta Lokasi Layung Coffee Roastery Arcamanik Bandung"
                src={STORE_INFO.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[360px] w-full border-0 sm:h-[440px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
