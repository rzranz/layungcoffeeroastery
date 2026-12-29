"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Users,
  Utensils,
  XCircle,
} from "lucide-react";
import { formatDateTime } from "@/lib/format";
import type { EventBooking, EventBookingStatus } from "@/types";

interface EventsCmsTabProps {
  bookings: EventBooking[];
  loading: boolean;
  onBookingsChanged: () => Promise<void>;
}

type StatusFilter = "all" | EventBookingStatus;

const STATUS_META: Record<
  EventBookingStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Pending",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  completed: {
    label: "Completed",
    badgeClass: "border-stone-200 bg-stone-100 text-stone-700",
  },
  declined: {
    label: "Declined",
    badgeClass: "border-red-200 bg-red-50 text-red-700",
  },
};

const FILTER_OPTIONS: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "Semua" },
  { id: "pending", label: "Pending" },
  { id: "confirmed", label: "Confirmed" },
  { id: "completed", label: "Completed" },
  { id: "declined", label: "Declined" },
];

function buildWhatsAppLink(booking: EventBooking): string {
  const digits = booking.phone.replace(/\D/g, "");
  let normalized = digits;
  if (normalized.startsWith("0")) {
    normalized = `62${normalized.slice(1)}`;
  } else if (normalized.startsWith("8")) {
    normalized = `62${normalized}`;
  }
  const text = encodeURIComponent(
    `Halo ${booking.picName} dari ${booking.organizationName}, kami dari Layung Coffee Roastery ingin menindaklanjuti pengajuan event #${booking.bookingCode} (${booking.eventType} pada ${booking.eventDate}).`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

export default function EventsCmsTab({
  bookings,
  loading,
  onBookingsChanged,
}: EventsCmsTabProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      all: bookings.length,
      pending: 0,
      confirmed: 0,
      completed: 0,
      declined: 0,
    };
    for (const booking of bookings) {
      map[booking.status] += 1;
    }
    return map;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === "all") return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  const handleUpdateStatus = async (
    bookingId: string,
    status: EventBookingStatus
  ) => {
    setUpdatingId(bookingId);
    setActionError(null);
    try {
      const res = await fetch(`/api/events/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(
          data.error ?? "Gagal memperbarui status pengajuan event."
        );
      }
      await onBookingsChanged();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat memperbarui status event."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-44 animate-pulse rounded-2xl border border-[#DFD9CC] bg-white p-5"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFD9CC] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((option) => {
            const active = statusFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setStatusFilter(option.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#1E2822] text-white"
                    : "border border-[#DFD9CC] bg-[#F5F2EB] text-[#1E2822] hover:border-[#A86420]"
                }`}
              >
                <span>{option.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-[#556058]"
                  }`}
                >
                  {counts[option.id]}
                </span>
              </button>
            );
          })}
        </div>

        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD9CC] px-3 py-1.5 text-xs font-semibold text-[#1E2822] transition hover:border-[#A86420] hover:text-[#A86420]"
        >
          <span>Halaman Formulir Event</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DFD9CC] bg-white px-6 py-14 text-center">
          <Calendar className="h-10 w-10 text-[#556058]/50" aria-hidden="true" />
          <p className="mt-3 text-base font-bold text-[#1E2822]">
            {bookings.length === 0
              ? "Belum ada pengajuan event masuk"
              : `Tidak ada pengajuan dengan status ${
                  FILTER_OPTIONS.find((f) => f.id === statusFilter)?.label ?? ""
                }`}
          </p>
          <p className="mt-1 max-w-md text-xs text-[#556058]">
            {bookings.length === 0
              ? "Semua pengajuan reservasi komunitas, meeting kantor, dan private event dari halaman publik akan tercatat otomatis di sini."
              : "Coba ubah filter status di atas untuk melihat pengajuan lainnya."}
          </p>
          {bookings.length === 0 ? (
            <Link
              href="/events"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#A86420] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#8C5117]"
            >
              <span>Buka Halaman Event (/events)</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className="mt-4 rounded-xl bg-[#1E2822] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A86420]"
            >
              Tampilkan Semua Pengajuan
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const meta = STATUS_META[booking.status];
            const isUpdating = updatingId === booking.id;
            const waUrl = buildWhatsAppLink(booking);

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-[#DFD9CC] bg-white p-5 transition hover:border-[#A86420]/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DFD9CC] pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#1E2822] px-2.5 py-1 font-mono text-xs font-bold text-white">
                        #{booking.bookingCode}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-xs text-[#556058]">
                        Diajukan {formatDateTime(booking.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-[#1E2822]">
                      {booking.organizationName}
                    </h3>
                    <p className="text-xs font-medium text-[#556058]">
                      PIC: <span className="text-[#1E2822]">{booking.picName}</span>{" "}
                      · Jenis Acara:{" "}
                      <span className="text-[#1E2822]">{booking.eventType}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WhatsApp PIC</span>
                    </a>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl bg-[#F5F2EB] p-3">
                    <p className="flex items-center gap-1.5 font-semibold text-[#556058]">
                      <Calendar className="h-3.5 w-3.5 text-[#A86420]" aria-hidden="true" />
                      <span>Jadwal Acara</span>
                    </p>
                    <p className="mt-1 font-semibold text-[#1E2822]">
                      {booking.eventDate}
                    </p>
                    <p className="text-[#556058]">
                      Mulai {booking.startTime} · Durasi {booking.durationHours} jam
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F5F2EB] p-3">
                    <p className="flex items-center gap-1.5 font-semibold text-[#556058]">
                      <Users className="h-3.5 w-3.5 text-[#A86420]" aria-hidden="true" />
                      <span>Kapasitas & Area</span>
                    </p>
                    <p className="mt-1 font-semibold text-[#1E2822]">
                      {booking.guestCount} Tamu
                    </p>
                    <p className="flex items-center gap-1 text-[#556058]">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{booking.preferredSpace}</span>
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F5F2EB] p-3">
                    <p className="flex items-center gap-1.5 font-semibold text-[#556058]">
                      <Utensils className="h-3.5 w-3.5 text-[#A86420]" aria-hidden="true" />
                      <span>Paket Katering</span>
                    </p>
                    <p className="mt-1 font-semibold text-[#1E2822]">
                      {booking.cateringPackage}
                    </p>
                    <p className="text-[#556058]">Sesuai permintaan PIC</p>
                  </div>

                  <div className="rounded-xl bg-[#F5F2EB] p-3">
                    <p className="flex items-center gap-1.5 font-semibold text-[#556058]">
                      <Phone className="h-3.5 w-3.5 text-[#A86420]" aria-hidden="true" />
                      <span>Kontak PIC</span>
                    </p>
                    <p className="mt-1 font-mono font-semibold text-[#1E2822]">
                      {booking.phone}
                    </p>
                    <p className="flex items-center gap-1 truncate text-[#556058]">
                      <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {booking.email || "Tidak dicantumkan"}
                      </span>
                    </p>
                  </div>
                </div>

                {booking.notes && (
                  <div className="mt-3 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB]/50 px-3.5 py-2.5 text-xs text-[#1E2822]">
                    <span className="font-semibold text-[#556058]">
                      Catatan Tambahan:{" "}
                    </span>
                    <span>{booking.notes}</span>
                  </div>
                )}

                {/* Action Bar */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DFD9CC] pt-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] text-[#556058]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Terakhir diperbarui: {formatDateTime(booking.updatedAt)}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isUpdating || booking.status === "confirmed"}
                      onClick={() =>
                        void handleUpdateStatus(booking.id, "confirmed")
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Konfirmasi</span>
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating || booking.status === "completed"}
                      onClick={() =>
                        void handleUpdateStatus(booking.id, "completed")
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E2822] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#2A2826] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Selesai</span>
                    </button>

                    <button
                      type="button"
                      disabled={isUpdating || booking.status === "declined"}
                      onClick={() =>
                        void handleUpdateStatus(booking.id, "declined")
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tolak</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
