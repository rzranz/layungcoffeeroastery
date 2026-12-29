"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Menu,
  MessageCircle,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { STORE_INFO } from "@/constants/landing";
import type {
  CreateEventBookingInput,
  EventBooking,
  EventCateringPackage,
  EventSpaceOption,
  EventTypeOption,
} from "@/types";

interface VenueSpaceCard {
  name: EventSpaceOption;
  label: string;
  capacity: string;
  image: string;
  alt: string;
  facilities: string[];
  description: string;
}

const VENUE_SPACES: VenueSpaceCard[] = [
  {
    name: "Area Lt. 1 Indoor AC",
    label: "Indoor Ber-AC",
    capacity: "20 - 30 Orang",
    image: "/images/layung/lt1-indoor-1.jpg",
    alt: "Area Lantai 1 Indoor AC Layung Coffee Roastery",
    facilities: ["Full AC", "Wi-Fi Kencang", "Colokan Tiap Meja", "Akses Bar Seduh"],
    description:
      "Ideal untuk corporate meeting, sesi presentasi, workshop kopi, dan diskusi fokus dengan suasana kayu hangat.",
  },
  {
    name: "Lt. 1 Semi Outdoor",
    label: "Teras & Bar Depan",
    capacity: "15 - 25 Orang",
    image: "/images/layung/lt1-semi-outdoor.jpg",
    alt: "Area Lantai 1 Semi Outdoor Layung Coffee Roastery",
    facilities: ["Area Teduh", "Dekat Parkir", "Akses Cepat Bar", "Ramah Komunitas"],
    description:
      "Spot favorit komunitas lari pagi, kumpul klub hobi, dan gathering santai di teras depan Jl. Golf Raya.",
  },
  {
    name: "Lt. 2 Outdoor & Rooftop",
    label: "Rooftop Terbuka",
    capacity: "40 - 70 Orang",
    image: "/images/layung/lt2-outdoor-1.jpg",
    alt: "Area Lantai 2 Outdoor dan Rooftop Layung Coffee Roastery",
    facilities: ["Area Luas", "Suasana Senja", "Setup Proyektor / Nobar", "Acoustic Ready"],
    description:
      "Ruang terbuka lega di lantai atas untuk acara komunitas besar, watch party nobar, hingga perayaan ulang tahun.",
  },
  {
    name: "Lt. 2 Semi Outdoor",
    label: "Semi Outdoor Beratap",
    capacity: "30 - 50 Orang",
    image: "/images/layung/lt2-semi-outdoor.jpg",
    alt: "Area Lantai 2 Semi Outdoor Layung Coffee Roastery",
    facilities: ["Atap Teduh", "Layout Meja Fleksibel", "Privasi Terjaga", "Dekorasi Custom"],
    description:
      "Area semi-outdoor beratap yang aman dari hujan untuk intimate wedding, lamaran, arisan, dan private gathering.",
  },
];

const EVENT_TYPE_OPTIONS: EventTypeOption[] = [
  "Community Gathering",
  "Corporate Meeting / WFC",
  "Intimate Wedding / Engagement",
  "Birthday / Private Party",
  "Nobar / Watch Party",
  "Workshop / Cupping",
];

const SPACE_OPTIONS: EventSpaceOption[] = [
  "Area Lt. 1 Indoor AC",
  "Lt. 1 Semi Outdoor",
  "Lt. 2 Outdoor & Rooftop",
  "Lt. 2 Semi Outdoor",
  "Full Venue Layung",
];

const CATERING_OPTIONS: EventCateringPackage[] = [
  "Coffee Break",
  "Coffee + Pastry",
  "Full Meal & Coffee",
  "Custom / Diskusi",
];

interface FormState {
  picName: string;
  organizationName: string;
  phone: string;
  email: string;
  eventType: EventTypeOption;
  eventDate: string;
  startTime: string;
  durationHours: string;
  guestCount: string;
  preferredSpace: EventSpaceOption;
  cateringPackage: EventCateringPackage;
  notes: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const INITIAL_FORM: FormState = {
  picName: "",
  organizationName: "",
  phone: "",
  email: "",
  eventType: "Community Gathering",
  eventDate: "",
  startTime: "09:00",
  durationHours: "3",
  guestCount: "25",
  preferredSpace: "Area Lt. 1 Indoor AC",
  cateringPackage: "Coffee + Pastry",
  notes: "",
};

export function EventBookingClient() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<EventBooking | null>(
    null
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [minDate] = useState<string>(() => getTodayDateString());

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleSelectSpace = (space: EventSpaceOption) => {
    setConfirmedBooking(null);
    updateField("preferredSpace", space);
    const el = document.getElementById("form-reservasi");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const validateForm = (): FormErrors => {
    const errors: FormErrors = {};
    if (!form.picName.trim()) {
      errors.picName = "Nama PIC wajib diisi.";
    }
    if (!form.organizationName.trim()) {
      errors.organizationName = "Nama organisasi atau komunitas wajib diisi.";
    }
    if (!form.phone.trim() || form.phone.trim().length < 8) {
      errors.phone = "Masukkan nomor WhatsApp aktif minimal 8 digit.";
    }
    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      errors.email = "Format email belum valid.";
    }
    if (!form.eventDate) {
      errors.eventDate = "Tanggal acara wajib dipilih.";
    }
    const duration = Number(form.durationHours);
    if (!Number.isFinite(duration) || duration < 1 || duration > 14) {
      errors.durationHours = "Durasi acara antara 1 sampai 14 jam.";
    }
    const guests = Number(form.guestCount);
    if (!Number.isFinite(guests) || guests < 5) {
      errors.guestCount = "Estimasi jumlah tamu minimal 5 orang.";
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const payload: CreateEventBookingInput = {
        picName: form.picName.trim(),
        organizationName: form.organizationName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        eventType: form.eventType,
        eventDate: form.eventDate,
        startTime: form.startTime || "09:00",
        durationHours: Math.round(Number(form.durationHours)),
        guestCount: Math.floor(Number(form.guestCount)),
        preferredSpace: form.preferredSpace,
        cateringPackage: form.cateringPackage,
        notes: form.notes.trim() || undefined,
      };

      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        booking?: EventBooking;
        error?: string;
      };

      if (!response.ok || !data.booking) {
        throw new Error(
          data.error || "Gagal mengirim pengajuan reservasi ruang."
        );
      }

      setConfirmedBooking(data.booking);
      setFieldErrors({});
      setForm(INITIAL_FORM);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat mengirim pengajuan. Silakan coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F5F2EB] text-[#1E2822]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#DFD9CC] bg-[#F5F2EB]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5"
            aria-label="Kembali ke Beranda Layung Coffee"
          >
            <img
              src="/images/layung-logo.jpg"
              alt="Logo Layung Coffee Roastery"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full border border-[#DFD9CC] object-cover"
            />
            <div>
              <span className="block font-display text-2xl leading-none font-extrabold uppercase tracking-wider text-[#1E2822]">
                LAYUNG
              </span>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-[#556058]">
                Event &amp; Venue
              </span>
            </div>
          </Link>

          <nav
            aria-label="Navigasi Halaman Event"
            className="hidden items-center gap-1 lg:flex"
          >
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-[#556058] transition-colors hover:bg-[#1E2822]/5 hover:text-[#1E2822]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Beranda
            </Link>
            <Link
              href="/menu"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-[#556058] transition-colors hover:bg-[#1E2822]/5 hover:text-[#1E2822]"
            >
              Daftar Menu
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileNavOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DFD9CC] bg-white text-[#1E2822] lg:hidden"
          >
            {mobileNavOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="border-t border-[#DFD9CC] bg-[#F5F2EB] px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              <Link
                href="/"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#1E2822] hover:bg-[#1E2822]/5"
              >
                Beranda
              </Link>
              <Link
                href="/menu"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#1E2822] hover:bg-[#1E2822]/5"
              >
                Daftar Menu Lengkap
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Editorial Venue Hero */}
      <section className="relative overflow-hidden bg-[#1E2822] text-white">
        <img
          src="/images/layung/lt2-outdoor-1.jpg"
          alt="Area Lantai 2 Outdoor Layung Coffee Roastery di Arcamanik, Bandung"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1E2822] via-[#1E2822]/65 to-[#1E2822]/45"
        />
        <div className="relative z-10 mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#1E2822]/65 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F5F2EB]">
            <MapPin className="h-3.5 w-3.5 text-[#A86420]" aria-hidden="true" />
            JL. GOLF RAYA NO. A3, ARCAMANIK · VENUE &amp; ROASTERY
          </span>
          <h1 className="mt-5 max-w-4xl font-display text-3xl leading-[1.04] font-extrabold uppercase tracking-tight text-white sm:text-4xl lg:text-5xl">
            RUANG ACARA UNTUK ORGANISASI, KOMUNITAS, CORPORATE, &amp; PRIVATE EVENT.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            Adakan gathering komunitas, rapat perusahaan, workshop kopi, nobar,
            hingga intimate celebration di Layung Coffee Roastery. Dilengkapi 4
            pilihan zona fleksibel, sajian kopi sangrai sendiri, dan paket hidangan
            dapur Layung.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#form-reservasi"
              className="inline-flex items-center gap-2 rounded-full bg-[#A86420] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#8C5117]"
            >
              Ajukan Reservasi Ruang
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#pilihan-ruang"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#1E2822]"
            >
              Lihat Pilihan Ruang
            </a>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        {/* Pilihan Ruang & Kapasitas */}
        <section id="pilihan-ruang">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A86420]">
                PILIHAN RUANG &amp; KAPASITAS
              </p>
              <h2 className="mt-2 font-display text-2xl leading-[1.08] font-extrabold uppercase tracking-tight text-[#1E2822] sm:text-3xl lg:text-4xl">
                EMPAT ZONA FLEKSIBEL DI LAYUNG.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#556058]">
              Butuh sewa penuh seluruh area hingga 120+ tamu? Pilih opsi{" "}
              <span className="font-semibold text-[#1E2822]">Full Venue Layung</span>{" "}
              pada formulir pengajuan di bawah.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {VENUE_SPACES.map((space) => (
              <article
                key={space.name}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#DFD9CC] bg-white transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ECE7E0]">
                  <img
                    src={space.image}
                    alt={space.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#1E2822]/88 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                      {space.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#A86420] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                      <Users className="h-3 w-3" aria-hidden="true" />
                      {space.capacity}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-3xl leading-tight font-extrabold uppercase tracking-tight text-[#1E2822]">
                    {space.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#556058]">
                    {space.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {space.facilities.map((facility) => (
                      <span
                        key={facility}
                        className="rounded-full border border-[#DFD9CC] bg-[#F5F2EB] px-3 py-1 text-xs font-medium text-[#1E2822]"
                      >
                        {facility}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 border-t border-[#DFD9CC] pt-4">
                    <button
                      type="button"
                      onClick={() => handleSelectSpace(space.name)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#1E2822] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#A86420]"
                    >
                      Pilih Ruang Ini
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Form Pengajuan Acara / Reservasi Ruang */}
        <section id="form-reservasi" className="mt-20 scroll-mt-24">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#A86420]/12 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#A86420]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                FORMULIR RESERVASI
              </span>
              <h2 className="mt-3 font-display text-2xl leading-[1.08] font-extrabold uppercase tracking-tight text-[#1E2822] sm:text-3xl lg:text-4xl">
                AJUKAN ACARA ATAU RESERVASI RUANG.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#556058]">
                Isi detail acara Anda melalui formulir ini. Tim Layung akan
                meninjau jadwal, menyiapkan penawaran paket kopi dan makanan, lalu
                menghubungi PIC via WhatsApp.
              </p>

              <div className="mt-6 space-y-3 rounded-3xl border border-[#DFD9CC] bg-white p-5">
                <div className="flex items-start gap-3">
                  <Calendar
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#A86420]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1E2822]">
                      Jam Operasional Venue
                    </p>
                    <p className="mt-0.5 text-xs text-[#556058]">
                      {STORE_INFO.hours}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#A86420]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1E2822]">
                      Lokasi
                    </p>
                    <p className="mt-0.5 text-xs text-[#556058]">
                      {STORE_INFO.address}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#A86420]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#1E2822]">
                      Respon Cepat
                    </p>
                    <p className="mt-0.5 text-xs text-[#556058]">
                      Pengajuan langsung tercatat di CMS Layung dan bisa segera
                      dikonfirmasi lewat WhatsApp RSVP.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              {confirmedBooking ? (
                <div
                  role="status"
                  className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-8"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DFD9CC] pb-6">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                          PENGAJUAN BERHASIL DITERIMA
                        </p>
                        <h3 className="mt-1 font-display text-3xl font-extrabold uppercase tracking-tight text-[#1E2822]">
                          RESERVASI TERCATAT
                        </h3>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#1E2822] px-4 py-2.5 text-right text-white">
                      <span className="block font-mono text-[10px] uppercase tracking-widest text-white/60">
                        Kode Booking
                      </span>
                      <span className="font-mono text-xl font-bold text-[#A86420]">
                        {confirmedBooking.bookingCode}
                      </span>
                    </div>
                  </div>

                  <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                    <div className="rounded-2xl bg-[#F5F2EB] p-4">
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-[#556058]">
                        PIC &amp; Organisasi
                      </dt>
                      <dd className="mt-1 font-semibold text-[#1E2822]">
                        {confirmedBooking.picName}
                      </dd>
                      <dd className="text-xs text-[#556058]">
                        {confirmedBooking.organizationName} · {confirmedBooking.phone}
                      </dd>
                    </div>

                    <div className="rounded-2xl bg-[#F5F2EB] p-4">
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-[#556058]">
                        Jenis Acara &amp; Tamu
                      </dt>
                      <dd className="mt-1 font-semibold text-[#1E2822]">
                        {confirmedBooking.eventType}
                      </dd>
                      <dd className="text-xs text-[#556058]">
                        Estimasi {confirmedBooking.guestCount} orang
                      </dd>
                    </div>

                    <div className="rounded-2xl bg-[#F5F2EB] p-4">
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-[#556058]">
                        Jadwal Acara
                      </dt>
                      <dd className="mt-1 font-semibold text-[#1E2822]">
                        {confirmedBooking.eventDate} · Pukul{" "}
                        {confirmedBooking.startTime} WIB
                      </dd>
                      <dd className="text-xs text-[#556058]">
                        Durasi {confirmedBooking.durationHours} jam
                      </dd>
                    </div>

                    <div className="rounded-2xl bg-[#F5F2EB] p-4">
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-[#556058]">
                        Ruang &amp; Paket Konsumsi
                      </dt>
                      <dd className="mt-1 font-semibold text-[#1E2822]">
                        {confirmedBooking.preferredSpace}
                      </dd>
                      <dd className="text-xs text-[#556058]">
                        Paket: {confirmedBooking.cateringPackage}
                      </dd>
                    </div>
                  </dl>

                  {confirmedBooking.notes && (
                    <div className="mt-4 rounded-2xl bg-[#F5F2EB] p-4 text-sm">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#556058]">
                        Catatan Tambahan
                      </p>
                      <p className="mt-1 text-[#1E2822]">{confirmedBooking.notes}</p>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#DFD9CC] pt-6">
                    <a
                      href={STORE_INFO.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#A86420] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#8C5117]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      Konfirmasi Cepat via WhatsApp
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmedBooking(null)}
                      className="rounded-full border border-[#DFD9CC] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#1E2822] transition-colors hover:border-[#1E2822]"
                    >
                      Ajukan Reservasi Lain
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="rounded-3xl border border-[#DFD9CC] bg-white p-6 shadow-sm sm:p-8"
                >
                  {submitError && (
                    <div
                      role="alert"
                      className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* PIC Name */}
                    <div>
                      <label
                        htmlFor="event-pic-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Nama PIC / Penanggung Jawab *
                      </label>
                      <input
                        id="event-pic-name"
                        type="text"
                        required
                        value={form.picName}
                        onChange={(e) => updateField("picName", e.target.value)}
                        aria-invalid={Boolean(fieldErrors.picName)}
                        aria-describedby={
                          fieldErrors.picName ? "err-pic-name" : undefined
                        }
                        placeholder="Contoh: Raka Pratama"
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] placeholder:text-[#556058]/70 focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.picName && (
                        <p id="err-pic-name" className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.picName}
                        </p>
                      )}
                    </div>

                    {/* Organization Name */}
                    <div>
                      <label
                        htmlFor="event-org-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Nama Organisasi / Komunitas *
                      </label>
                      <input
                        id="event-org-name"
                        type="text"
                        required
                        value={form.organizationName}
                        onChange={(e) =>
                          updateField("organizationName", e.target.value)
                        }
                        aria-invalid={Boolean(fieldErrors.organizationName)}
                        aria-describedby={
                          fieldErrors.organizationName ? "err-org-name" : undefined
                        }
                        placeholder="Contoh: Arcamanik Runners / PT Maju"
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] placeholder:text-[#556058]/70 focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.organizationName && (
                        <p id="err-org-name" className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.organizationName}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label
                        htmlFor="event-phone"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Nomor WhatsApp Aktif *
                      </label>
                      <input
                        id="event-phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        aria-invalid={Boolean(fieldErrors.phone)}
                        aria-describedby={fieldErrors.phone ? "err-phone" : undefined}
                        placeholder="Contoh: 081234567890"
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] placeholder:text-[#556058]/70 focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.phone && (
                        <p id="err-phone" className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="event-email"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Email Konfirmasi (Opsional)
                      </label>
                      <input
                        id="event-email"
                        type="email"
                        value={form.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? "err-email" : undefined}
                        placeholder="nama@organisasi.com"
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] placeholder:text-[#556058]/70 focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.email && (
                        <p id="err-email" className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    {/* Event Type */}
                    <div>
                      <label
                        htmlFor="event-type"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Jenis Acara
                      </label>
                      <select
                        id="event-type"
                        value={form.eventType}
                        onChange={(e) =>
                          updateField("eventType", e.target.value as EventTypeOption)
                        }
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      >
                        {EVENT_TYPE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Preferred Space */}
                    <div>
                      <label
                        htmlFor="event-space"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Pilihan Ruang
                      </label>
                      <select
                        id="event-space"
                        value={form.preferredSpace}
                        onChange={(e) =>
                          updateField(
                            "preferredSpace",
                            e.target.value as EventSpaceOption
                          )
                        }
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      >
                        {SPACE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Event Date */}
                    <div>
                      <label
                        htmlFor="event-date"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Tanggal Acara *
                      </label>
                      <input
                        id="event-date"
                        type="date"
                        min={minDate}
                        required
                        value={form.eventDate}
                        onChange={(e) => updateField("eventDate", e.target.value)}
                        aria-invalid={Boolean(fieldErrors.eventDate)}
                        aria-describedby={
                          fieldErrors.eventDate ? "err-date" : undefined
                        }
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.eventDate && (
                        <p id="err-date" className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.eventDate}
                        </p>
                      )}
                    </div>

                    {/* Start Time */}
                    <div>
                      <label
                        htmlFor="event-start-time"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Jam Mulai (WIB)
                      </label>
                      <input
                        id="event-start-time"
                        type="time"
                        value={form.startTime}
                        onChange={(e) => updateField("startTime", e.target.value)}
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      />
                    </div>

                    {/* Duration Hours */}
                    <div>
                      <label
                        htmlFor="event-duration"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Durasi Acara (Jam)
                      </label>
                      <input
                        id="event-duration"
                        type="number"
                        min={1}
                        max={14}
                        value={form.durationHours}
                        onChange={(e) => updateField("durationHours", e.target.value)}
                        aria-invalid={Boolean(fieldErrors.durationHours)}
                        aria-describedby={
                          fieldErrors.durationHours ? "err-duration" : undefined
                        }
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.durationHours && (
                        <p id="err-duration" className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.durationHours}
                        </p>
                      )}
                    </div>

                    {/* Guest Count */}
                    <div>
                      <label
                        htmlFor="event-guests"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Estimasi Jumlah Tamu *
                      </label>
                      <input
                        id="event-guests"
                        type="number"
                        min={5}
                        max={200}
                        required
                        value={form.guestCount}
                        onChange={(e) => updateField("guestCount", e.target.value)}
                        aria-invalid={Boolean(fieldErrors.guestCount)}
                        aria-describedby={
                          fieldErrors.guestCount ? "err-guests" : undefined
                        }
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      />
                      {fieldErrors.guestCount && (
                        <p id="err-guests" className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.guestCount}
                        </p>
                      )}
                    </div>

                    {/* Catering Package */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="event-catering"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Paket Konsumsi &amp; Kopi
                      </label>
                      <select
                        id="event-catering"
                        value={form.cateringPackage}
                        onChange={(e) =>
                          updateField(
                            "cateringPackage",
                            e.target.value as EventCateringPackage
                          )
                        }
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      >
                        {CATERING_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Notes */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="event-notes"
                        className="block text-xs font-bold uppercase tracking-wider text-[#1E2822]"
                      >
                        Catatan Kebutuhan Acara (Opsional)
                      </label>
                      <textarea
                        id="event-notes"
                        rows={4}
                        value={form.notes}
                        onChange={(e) => updateField("notes", e.target.value)}
                        placeholder="Tuliskan kebutuhan khusus seperti susunan meja, proyektor, sound system, dekorasi, atau permintaan menu tertentu..."
                        className="mt-2 w-full rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-sm text-[#1E2822] placeholder:text-[#556058]/70 focus:border-[#1E2822] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[#DFD9CC] pt-6 sm:flex-row sm:items-center">
                    <p className="text-xs text-[#556058]">
                      Kolom bertanda <span className="font-bold text-[#1E2822]">*</span>{" "}
                      wajib diisi. Pengajuan tidak langsung memungut biaya.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#A86420] px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#8C5117] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      {submitting ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          Mengirim Pengajuan...
                        </>
                      ) : (
                        <>
                          Kirim Pengajuan Acara
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Compact Footer */}
      <footer className="mt-12 border-t border-[#DFD9CC] bg-[#1E2822] py-8 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-white/60 sm:flex-row sm:px-6">
          <p>
            {STORE_INFO.brandFullName} · {STORE_INFO.district} ·{" "}
            {STORE_INFO.hoursShort}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5 font-mono uppercase tracking-wider">
            <Link href="/" className="transition-colors hover:text-white">
              Beranda
            </Link>
            <Link href="/menu" className="transition-colors hover:text-white">
              Menu
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
