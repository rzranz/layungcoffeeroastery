import { Clock, MapPin, Navigation, Sparkles } from "lucide-react";
import { LOCATION_AMENITIES, STORE_INFO } from "@/constants/landing";

export function LocationSection() {
  return (
    <section
      id="lokasi"
      className="border-t border-[#E6E1DA] bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D95B26]">
              LOKASI &amp; FASILITAS
            </p>
            <h2 className="mt-3 font-display text-5xl leading-[0.95] font-extrabold uppercase tracking-tight text-[#161514] sm:text-6xl">
              MAMPIR KE ARCAMANIK, BANDUNG.
            </h2>

            <div className="mt-7 space-y-4 border-y border-[#E6E1DA] py-6">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#D95B26]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B655F]">
                    Alamat Kedai &amp; Roastery
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-[#161514]">
                    {STORE_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#D95B26]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6B655F]">
                    Jam Operasional
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#161514]">
                    {STORE_INFO.hours}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6B655F]">
                <Sparkles className="h-3.5 w-3.5 text-[#D95B26]" aria-hidden="true" />
                Fasilitas Tersedia
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {LOCATION_AMENITIES.map((amenity) => (
                  <span
                    key={amenity}
                    className="rounded-full border border-[#E6E1DA] bg-[#F7F5F2] px-3.5 py-1.5 text-xs font-semibold text-[#161514]"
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
                className="inline-flex items-center gap-2 rounded-full bg-[#161514] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#D95B26]"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                Buka Google Maps
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[2rem] border border-[#E6E1DA] bg-[#F7F5F2] shadow-sm">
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
