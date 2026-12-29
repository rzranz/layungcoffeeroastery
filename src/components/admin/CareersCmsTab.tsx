"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Briefcase,
  ExternalLink,
  MessageCircle,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import type {
  CareerApplication,
  CareerApplicationStatus,
  CareerDepartment,
  CareerEmploymentType,
  CareerJob,
} from "@/types";

interface CareersCmsTabProps {
  jobs: CareerJob[];
  applications: CareerApplication[];
  onChanged: () => Promise<void>;
}

const DEPARTMENTS: CareerDepartment[] = [
  "Bar & Coffee",
  "Kitchen & Pastry",
  "Operasional",
  "Roastery",
];

const TYPES: CareerEmploymentType[] = [
  "Full-Time",
  "Part-Time",
  "Freelance / Weekend",
];

const STATUS_OPTIONS: Array<{ value: CareerApplicationStatus; label: string }> =
  [
    { value: "new", label: "Baru" },
    { value: "reviewing", label: "Review" },
    { value: "interview", label: "Interview" },
    { value: "hired", label: "Diterima" },
    { value: "declined", label: "Ditolak" },
  ];

function buildWhatsAppLink(phone: string, name: string, jobTitle: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.startsWith("0")
    ? `62${digits.slice(1)}`
    : digits.startsWith("62")
    ? digits
    : `62${digits}`;
  const text = encodeURIComponent(
    `Halo ${name}, kami dari tim Layung Coffee Roastery. Terima kasih sudah melamar posisi ${jobTitle}. Apakah Anda bersedia untuk jadwal interview singkat?`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

export default function CareersCmsTab({
  jobs,
  applications,
  onChanged,
}: CareersCmsTabProps) {
  const [subTab, setSubTab] = useState<"jobs" | "applications">("jobs");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Quick-create form for urgent hiring
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState<CareerDepartment>("Bar & Coffee");
  const [employmentType, setEmploymentType] =
    useState<CareerEmploymentType>("Part-Time");
  const [urgent, setUrgent] = useState(true);
  const [summary, setSummary] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreateJob = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || creating) return;
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/careers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          department,
          employmentType,
          urgent,
          isOpen: true,
          summary:
            summary.trim() ||
            `Dibutuhkan segera ${title.trim()} untuk mendukung operasional Layung Coffee Roastery di Arcamanik, Bandung.`,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal menambahkan lowongan.");
      }
      setTitle("");
      setSummary("");
      await onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menambahkan lowongan."
      );
    } finally {
      setCreating(false);
    }
  };

  const handleToggleJob = async (
    job: CareerJob,
    field: "isOpen" | "urgent"
  ) => {
    setBusyId(job.id);
    setError(null);
    try {
      const res = await fetch(`/api/careers/${job.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: !job[field] }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Gagal memperbarui lowongan.");
      }
      await onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memperbarui lowongan."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteJob = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/careers/${id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Gagal menghapus lowongan.");
      }
      await onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menghapus lowongan."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateAppStatus = async (
    id: string,
    status: CareerApplicationStatus
  ) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/careers/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        throw new Error("Gagal memperbarui status pelamar.");
      }
      await onChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memperbarui status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const newAppsCount = applications.filter((a) => a.status === "new").length;

  return (
    <div className="space-y-6">
      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab("jobs")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              subTab === "jobs"
                ? "bg-[#1E2822] text-white"
                : "border border-[#DFD9CC] bg-white text-[#1E2822]"
            }`}
          >
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            <span>Lowongan ({jobs.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("applications")}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              subTab === "applications"
                ? "bg-[#1E2822] text-white"
                : "border border-[#DFD9CC] bg-white text-[#1E2822]"
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Pelamar Masuk ({applications.length})</span>
            {newAppsCount > 0 && (
              <span className="rounded-full bg-[#A86420] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                {newAppsCount}
              </span>
            )}
          </button>
        </div>

        <a
          href="/career"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DFD9CC] bg-white px-4 py-2 text-xs font-semibold text-[#1E2822] hover:border-[#1E2822]"
        >
          <span>Lihat Halaman /career</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {subTab === "jobs" ? (
        <div className="space-y-6">
          {/* Quick Urgent Hiring Form */}
          <form
            onSubmit={handleCreateJob}
            className="rounded-3xl border border-[#DFD9CC] bg-white p-6"
          >
            <h2 className="font-display text-2xl font-bold uppercase text-[#1E2822]">
              Buka Lowongan Cepat (Hiring Dadakan)
            </h2>
            <p className="mt-1 text-xs text-[#556058]">
              Lowongan yang dibuat langsung tampil di halaman publik `/career`.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Judul Posisi (mis. Barista Shift Sore)"
                className="min-h-[44px] rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
              />
              <select
                value={department}
                onChange={(e) =>
                  setDepartment(e.target.value as CareerDepartment)
                }
                aria-label="Departemen"
                className="min-h-[44px] rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 text-sm text-[#1E2822]"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={employmentType}
                onChange={(e) =>
                  setEmploymentType(e.target.value as CareerEmploymentType)
                }
                aria-label="Tipe Pekerjaan"
                className="min-h-[44px] rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 text-sm text-[#1E2822]"
              >
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center">
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Ringkasan singkat tugas / jadwal shift (opsional)"
                className="min-h-[44px] flex-1 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 text-sm text-[#1E2822] focus:border-[#A86420] focus:bg-white focus:outline-none"
              />
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#1E2822]">
                <input
                  type="checkbox"
                  checked={urgent}
                  onChange={(e) => setUrgent(e.target.checked)}
                  className="h-4 w-4 accent-[#A86420]"
                />
                <span>Tandai Dibutuhkan Segera</span>
              </label>
              <button
                type="submit"
                disabled={creating || !title.trim()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#A86420] px-5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#8C5117] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{creating ? "Menyimpan..." : "Terbitkan"}</span>
              </button>
            </div>
          </form>

          {/* Existing Jobs List */}
          <div className="space-y-3">
            {jobs.map((job) => {
              const busy = busyId === job.id;
              return (
                <div
                  key={job.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#DFD9CC] bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#8F5318] uppercase">
                        {job.department}
                      </span>
                      <span className="text-xs text-[#556058]">
                        · {job.employmentType}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          job.isOpen
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-[#F5F2EB] text-[#556058]"
                        }`}
                      >
                        {job.isOpen ? "Dibuka" : "Ditutup"}
                      </span>
                      {job.urgent && (
                        <span className="rounded-md bg-[#A86420] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
                          Urgent
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-bold uppercase text-[#1E2822]">
                      {job.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#556058]">{job.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleJob(job, "isOpen")}
                      className="min-h-[40px] rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3.5 text-xs font-semibold text-[#1E2822] hover:border-[#1E2822]"
                    >
                      {job.isOpen ? "Tutup Lowongan" : "Buka Kembali"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleJob(job, "urgent")}
                      className="min-h-[40px] rounded-xl border border-[#DFD9CC] bg-white px-3 text-xs font-semibold text-[#1E2822] hover:border-[#A86420]"
                    >
                      {job.urgent ? "Lepas Urgent" : "Set Urgent"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDeleteJob(job.id)}
                      aria-label={`Hapus lowongan ${job.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-[#556058] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {applications.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#DFD9CC] bg-white p-10 text-center text-sm text-[#556058]">
              Belum ada pelamar masuk dari halaman `/career`.
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="rounded-2xl border border-[#DFD9CC] bg-white p-5"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="min-w-0 space-y-1">
                    <p className="font-mono text-xs font-bold text-[#8F5318] uppercase">
                      {app.jobTitle}
                    </p>
                    <h3 className="font-display text-xl font-bold uppercase text-[#1E2822]">
                      {app.fullName}
                    </h3>
                    <p className="font-mono text-xs text-[#556058]">
                      WA: {app.phone}
                      {app.email ? ` · ${app.email}` : ""} · Mulai:{" "}
                      {app.availability}
                    </p>
                    <p className="pt-1 text-sm text-[#1E2822]">
                      {app.experienceSummary}
                    </p>
                    {app.cvUrl && (
                      <a
                        href={app.cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-[#8F5318] hover:underline"
                      >
                        <span>Buka Link CV / Portofolio</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 md:shrink-0">
                    <select
                      value={app.status}
                      disabled={busyId === app.id}
                      onChange={(e) =>
                        void handleUpdateAppStatus(
                          app.id,
                          e.target.value as CareerApplicationStatus
                        )
                      }
                      aria-label={`Status lamaran ${app.fullName}`}
                      className="min-h-[40px] rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-3 text-xs font-semibold text-[#1E2822]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <a
                      href={buildWhatsAppLink(
                        app.phone,
                        app.fullName,
                        app.jobTitle
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hubungi WA</span>
                    </a>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
