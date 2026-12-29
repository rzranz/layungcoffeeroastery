"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Menu,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  X,
} from "lucide-react";
import { STORE_INFO } from "@/constants/landing";
import type { CareerDepartment, CareerJob } from "@/types";

const LAYUNG_VALUES = [
  {
    number: "01",
    title: "Hangat & Ramah",
    description:
      "Setiap tamu yang datang ke Arcamanik disambut dengan sapaan tulus dan suasana ruang yang nyaman untuk kerja maupun berkumpul.",
  },
  {
    number: "02",
    title: "Teliti di Setiap Seduhan",
    description:
      "Kami menjaga konsistensi resep, kalibrasi espresso, kebersihan bar, dan kualitas bahan dari jam buka hingga tutup.",
  },
  {
    number: "03",
    title: "Sigap & Saling Bantu",
    description:
      "Saat jam sibuk atau acara komunitas berlangsung, seluruh kru saling mendukung lintas posisi agar pelayanan tetap lancar.",
  },
  {
    number: "04",
    title: "Ruang untuk Belajar",
    description:
      "Kru baru mendapat pendampingan dasar penyeduhan kopi, pelayanan, dan pengenalan roastery langsung bersama tim bar.",
  },
];

const DEPARTMENTS: Array<CareerDepartment | "Semua"> = [
  "Semua",
  "Bar & Coffee",
  "Kitchen & Pastry",
  "Operasional",
  "Roastery",
];

export default function CareerPageClient() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDept, setSelectedDept] = useState<CareerDepartment | "Semua">(
    "Semua"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Application Modal state
  const [applyingJob, setApplyingJob] = useState<{
    id: string | null;
    title: string;
  } | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [availability, setAvailability] = useState("Siap mulai secepatnya");
  const [cvUrl, setCvUrl] = useState("");
  const [experienceSummary, setExperienceSummary] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState<{
    fullName: string;
    jobTitle: string;
  } | null>(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/careers?open=true", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Gagal memuat daftar lowongan Layung Coffee.");
      }
      const data = (await res.json()) as { jobs?: CareerJob[] };
      setJobs(data.jobs ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kendala saat memuat data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    if (!applyingJob) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setApplyingJob(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [applyingJob]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesDept =
        selectedDept === "Semua" || job.department === selectedDept;
      const matchesQuery =
        q.length === 0 ||
        job.title.toLowerCase().includes(q) ||
        job.department.toLowerCase().includes(q) ||
        job.employmentType.toLowerCase().includes(q) ||
        job.summary.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [jobs, selectedDept, searchQuery]);

  const openApplyModal = (job: { id: string | null; title: string }) => {
    setApplyingJob(job);
    setSubmitError(null);
    setSubmittedSuccess(null);
  };

  const handleSubmitApplication = async (event: FormEvent) => {
    event.preventDefault();
    if (!applyingJob || submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/careers/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId: applyingJob.id,
          jobTitle: applyingJob.title,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          availability: availability.trim(),
          cvUrl: cvUrl.trim(),
          experienceSummary: experienceSummary.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal mengirim lamaran.");
      }

      setSubmittedSuccess({
        fullName: fullName.trim(),
        jobTitle: applyingJob.title,
      });
      setFullName("");
      setPhone("");
      setEmail("");
      setCvUrl("");
      setExperienceSummary("");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal mengirim lamaran."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#1E2822]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#DFD9CC] bg-[#F5F2EB]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Beranda Layung Coffee"
          >
            <img
              src="/images/layung-logo.jpg"
              alt="Logo Layung Coffee Roastery"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full border border-[#DFD9CC] object-cover"
            />
            <span className="font-display text-2xl font-extrabold uppercase tracking-wider text-[#1E2822]">
              LAYUNG
            </span>
          </Link>

          <nav
            aria-label="Navigasi Halaman Karir"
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
              Menu
            </Link>
            <Link
              href="/events"
              className="rounded-full px-3.5 py-2 text-sm font-medium text-[#556058] transition-colors hover:bg-[#1E2822]/5 hover:text-[#1E2822]"
            >
              Event
            </Link>
            <Link
              href="/order"
              className="ml-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#A86420] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#8C5117]"
            >
              Pesan dari Meja
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={mobileNavOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DFD9CC] bg-white text-[#1E2822] lg:hidden"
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
                Daftar Menu
              </Link>
              <Link
                href="/events"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#1E2822] hover:bg-[#1E2822]/5"
              >
                Event &amp; Venue
              </Link>
            </div>
            <div className="mt-3 border-t border-[#DFD9CC] pt-3">
              <Link
                href="/order"
                onClick={() => setMobileNavOpen(false)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[#A86420] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Pesan dari Meja
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Editorial Career Hero */}
      <section className="relative overflow-hidden bg-[#1E2822] text-white">
        <img
          src="/images/layung/lt1-indoor-2.jpg"
          alt="Suasana kerja dan bar Layung Coffee Roastery di Arcamanik, Bandung"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1E2822] via-[#1E2822]/65 to-[#1E2822]/45"
        />

        <div className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#E3A857]">
            KARIR LAYUNG COFFEE · ARCAMANIK, BANDUNG
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-3xl leading-[1.04] font-extrabold uppercase tracking-tight text-white sm:text-5xl">
            BERTUMBUH BERSAMA TIM BAR &amp; ROASTERY LAYUNG.
          </h1>
          <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-white/85 sm:text-base">
            Kami mencari pribadi yang ramah, teliti, dan senang melayani untuk
            mengisi posisi penuh waktu, paruh waktu, maupun kebutuhan shift
            cepat di kedai kami.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#lowongan"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#A86420] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#8C5117]"
            >
              Lihat Lowongan Terbuka
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() =>
                openApplyModal({
                  id: null,
                  title: "Talent Pool / Lamaran Terbuka",
                })
              }
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#1E2822]"
            >
              Titip CV (Talent Pool)
            </button>
          </div>
        </div>
      </section>

      {/* Work Culture Values */}
      <section className="border-b border-[#DFD9CC] bg-[#F5F2EB] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#8F5318]">
              BUDAYA KERJA LAYUNG
            </p>
            <h2 className="mt-2 font-display text-3xl leading-[1.05] font-extrabold uppercase tracking-tight text-[#1E2822] sm:text-4xl">
              CARA KAMI BEKERJA SETIAP HARI.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {LAYUNG_VALUES.map((val) => (
              <div
                key={val.number}
                className="flex flex-col justify-between rounded-2xl border border-[#DFD9CC] bg-white p-6"
              >
                <div>
                  <span className="font-mono text-xs font-bold tracking-widest text-[#8F5318]">
                    {val.number}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold uppercase text-[#1E2822]">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#556058]">
                    {val.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Job Openings Board */}
      <main
        id="lowongan"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16 sm:px-6 sm:py-20"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#DFD9CC] pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#8F5318]">
              LOWONGAN AKTIF
            </p>
            <h2 className="mt-2 font-display text-3xl leading-[1.05] font-extrabold uppercase tracking-tight text-[#1E2822] sm:text-4xl">
              POSISI YANG SEDANG DIBUKA.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void fetchJobs()}
            className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full border border-[#DFD9CC] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#1E2822] transition hover:border-[#1E2822]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Muat Ulang</span>
          </button>
        </div>

        {/* Filters */}
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS.map((dept) => {
              const active = selectedDept === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-[#1E2822] bg-[#1E2822] text-white"
                      : "border-[#DFD9CC] bg-white text-[#1E2822] hover:border-[#1E2822]/40"
                  }`}
                >
                  {dept}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:max-w-xs">
            <label htmlFor="career-search" className="sr-only">
              Cari posisi lowongan
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#556058]"
              aria-hidden="true"
            />
            <input
              id="career-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari posisi (Barista, Kitchen...)"
              className="min-h-[44px] w-full rounded-full border border-[#DFD9CC] bg-white py-2.5 pr-4 pl-10 text-sm text-[#1E2822] placeholder:text-[#556058] focus:border-[#A86420] focus:outline-none"
            />
          </div>
        </div>

        {/* Job List States */}
        <div className="mt-8">
          {loading ? (
            <div className="space-y-4" aria-busy="true">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-32 animate-pulse rounded-3xl border border-[#DFD9CC] bg-white"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-red-200 bg-white p-8 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
              <p className="mt-3 text-sm font-bold text-[#1E2822]">{error}</p>
              <button
                type="button"
                onClick={() => void fetchJobs()}
                className="mt-4 min-h-[44px] rounded-xl bg-[#1E2822] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Coba Lagi
              </button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#DFD9CC] bg-white px-6 py-12 text-center">
              <Briefcase className="mx-auto h-10 w-10 text-[#556058]/50" />
              <h3 className="mt-3 font-display text-2xl font-bold uppercase text-[#1E2822]">
                Belum Ada Lowongan yang Cocok
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#556058]">
                Saat ini posisi tersebut sedang penuh atau belum dibuka. Anda
                tetap dapat menitipkan CV ke Talent Pool agar kami hubungi saat
                ada kebutuhan shift mendadak.
              </p>
              <button
                type="button"
                onClick={() =>
                  openApplyModal({
                    id: null,
                    title: "Talent Pool / Lamaran Terbuka",
                  })
                }
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#A86420] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#8C5117]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Kirim ke Talent Pool</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map((job) => {
                const expanded = expandedJobId === job.id;
                return (
                  <article
                    key={job.id}
                    className="overflow-hidden rounded-3xl border border-[#DFD9CC] bg-white transition hover:border-[#1E2822]/35"
                  >
                    <div className="flex flex-col justify-between gap-4 p-6 md:flex-row md:items-center">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#8F5318]">
                            {job.department}
                          </span>
                          <span className="text-[#DFD9CC]">·</span>
                          <span className="font-mono text-xs font-semibold text-[#556058]">
                            {job.employmentType}
                          </span>
                          {job.urgent && (
                            <span className="rounded-md bg-[#A86420] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                              Dibutuhkan Segera
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 font-display text-2xl font-bold uppercase text-[#1E2822]">
                          {job.title}
                        </h3>
                        <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-[#556058]">
                          {job.summary}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#556058]">
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#8F5318]" />
                            {job.location}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#8F5318]" />
                            {job.employmentType}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 md:shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedJobId(expanded ? null : job.id)
                          }
                          aria-expanded={expanded}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-2 text-xs font-semibold text-[#1E2822] transition hover:border-[#1E2822]"
                        >
                          <span>{expanded ? "Tutup Detail" : "Detail Posisi"}</span>
                          {expanded ? (
                            <ChevronUp className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openApplyModal({ id: job.id, title: job.title })
                          }
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#A86420] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#8C5117]"
                        >
                          <span>Lamar Sekarang</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {expanded && (
                      <div className="grid grid-cols-1 gap-6 border-t border-[#DFD9CC] bg-[#F5F2EB]/60 p-6 md:grid-cols-2">
                        <div>
                          <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#1E2822]">
                            Tanggung Jawab Utama
                          </h4>
                          <ul className="mt-3 space-y-2 text-sm text-[#556058]">
                            {job.responsibilities.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A86420]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#1E2822]">
                            Kualifikasi
                          </h4>
                          <ul className="mt-3 space-y-2 text-sm text-[#556058]">
                            {job.requirements.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1E2822]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Compact Footer */}
      <footer className="border-t border-[#DFD9CC] bg-[#1E2822] py-8 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-white/65 sm:flex-row sm:px-6">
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
            <Link href="/events" className="transition-colors hover:text-white">
              Event
            </Link>
            <Link href="/order" className="transition-colors hover:text-white">
              Pesan Meja
            </Link>
          </div>
        </div>
      </footer>

      {/* Application Modal */}
      {applyingJob && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1E2822]/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="apply-modal-title"
          onClick={() => setApplyingJob(null)}
        >
          <div
            className="max-h-[92dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-t-3xl border border-[#DFD9CC] bg-white p-6 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DFD9CC] pb-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#8F5318]">
                  Formulir Lamaran
                </p>
                <h2
                  id="apply-modal-title"
                  className="mt-1 font-display text-2xl font-bold uppercase text-[#1E2822]"
                >
                  {applyingJob.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setApplyingJob(null)}
                aria-label="Tutup formulir lamaran"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5F2EB] text-[#1E2822]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {submittedSuccess ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h3 className="mt-4 font-display text-2xl font-bold uppercase text-[#1E2822]">
                  Lamaran Terkirim!
                </h3>
                <p className="mt-2 text-sm text-[#556058]">
                  Terima kasih, <strong>{submittedSuccess.fullName}</strong>.
                  Data lamaran Anda untuk posisi{" "}
                  <strong>{submittedSuccess.jobTitle}</strong> sudah masuk ke
                  tim operasional Layung Coffee.
                </p>
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                  <a
                    href={STORE_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#A86420] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#8C5117]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Konfirmasi via WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setApplyingJob(null)}
                    className="min-h-[44px] rounded-full border border-[#DFD9CC] bg-[#F5F2EB] px-5 py-2.5 text-xs font-semibold text-[#1E2822]"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="apply-name"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#556058]"
                  >
                    Nama Lengkap *
                  </label>
                  <input
                    id="apply-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Dika Pratama"
                    className="min-h-[44px] w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="apply-phone"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#556058]"
                    >
                      No. WhatsApp *
                    </label>
                    <input
                      id="apply-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="min-h-[44px] w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 py-2.5 font-mono text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="apply-email"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#556058]"
                    >
                      Email
                    </label>
                    <input
                      id="apply-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="min-h-[44px] w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="apply-availability"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#556058]"
                    >
                      Ketersediaan Mulai
                    </label>
                    <input
                      id="apply-availability"
                      type="text"
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      placeholder="Misal: Siap mulai minggu ini"
                      className="min-h-[44px] w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="apply-cv"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#556058]"
                    >
                      Link CV / Portofolio (Opsional)
                    </label>
                    <input
                      id="apply-cv"
                      type="url"
                      value={cvUrl}
                      onChange={(e) => setCvUrl(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="min-h-[44px] w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 py-2.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="apply-exp"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#556058]"
                  >
                    Pengalaman Singkat / Ceritakan Diri Anda *
                  </label>
                  <textarea
                    id="apply-exp"
                    rows={3}
                    required
                    value={experienceSummary}
                    onChange={(e) => setExperienceSummary(e.target.value)}
                    placeholder="Ceritakan pengalaman kerja/barista, domisili, atau alasan ingin bergabung di Layung Coffee."
                    className="w-full rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] p-3.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
                  />
                </div>

                {submitError && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#A86420] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#8C5117] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{submitting ? "Mengirim Lamaran..." : "Kirim Lamaran"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
