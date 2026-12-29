"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  QrCode,
  StopCircle,
  UtensilsCrossed,
} from "lucide-react";
import type { TableWithOrders } from "@/types";
import TableQrCode from "./TableQrCode";

interface BarcodeDetectorLike {
  detect: (source: CanvasImageSource) => Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: {
      formats?: string[];
    }) => BarcodeDetectorLike;
  }
}

const FALLBACK_TABLES: Array<{
  id: string;
  tableNumber: string;
  zone: "Indoor" | "Bar" | "Outdoor";
  capacity: number;
}> = Array.from({ length: 12 }, (_, idx) => {
  const id = `T${String(idx + 1).padStart(2, "0")}`;
  return {
    id,
    tableNumber: id,
    zone: idx < 6 ? "Indoor" : idx < 9 ? "Bar" : "Outdoor",
    capacity: idx === 11 ? 6 : idx < 2 || (idx >= 6 && idx < 9) ? 2 : 4,
  };
});

function extractTableIdFromQr(raw: string): string | null {
  const cleaned = raw.trim();
  const pathMatch = cleaned.match(/\/table\/(T?\d{1,2})/i);
  const directMatch = cleaned.match(/^(T?\d{1,2})$/i);
  const token = pathMatch?.[1] ?? directMatch?.[1];
  if (!token) return null;
  const num = Number.parseInt(token.replace(/^T/i, ""), 10);
  if (!Number.isFinite(num) || num < 1 || num > 12) return null;
  return `T${String(num).padStart(2, "0")}`;
}

export default function TableVerifyGate() {
  const router = useRouter();
  const [tables, setTables] = useState(FALLBACK_TABLES);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [mismatchTableId, setMismatchTableId] = useState<string | null>(null);
  const [verifiedTableId, setVerifiedTableId] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    fetch("/api/tables", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { tables?: TableWithOrders[] } | null) => {
        if (data?.tables && data.tables.length > 0) {
          setTables(
            data.tables.map((t) => ({
              id: t.id,
              tableNumber: t.tableNumber,
              zone: t.zone,
              capacity: t.capacity,
            }))
          );
        }
      })
      .catch(() => {
        // Keep fallback table list
      });
  }, []);

  const stopScanner = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setScannerOpen(false);
  }, []);

  useEffect(() => {
    return () => stopScanner();
  }, [stopScanner]);

  const handleQrDetected = useCallback(
    (rawValue: string) => {
      const detectedId = extractTableIdFromQr(rawValue);
      if (!detectedId) {
        setScannerError(
          "QR tidak dikenali sebagai QR meja Layung Coffee. Pastikan mengarahkan kamera ke QR di meja Anda."
        );
        return;
      }

      stopScanner();
      if (selectedTableId && detectedId !== selectedTableId) {
        setMismatchTableId(detectedId);
        return;
      }

      setMismatchTableId(null);
      setVerifiedTableId(detectedId);
      window.setTimeout(() => {
        router.push(`/table/${detectedId}`);
      }, 450);
    },
    [selectedTableId, stopScanner, router]
  );

  const startScanner = async () => {
    setScannerError(null);
    setMismatchTableId(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setScannerError(
        "Browser ini belum mendukung akses kamera langsung. Gunakan kamera bawaan HP Anda untuk scan QR di meja."
      );
      return;
    }

    if (typeof window === "undefined" || !window.BarcodeDetector) {
      setScannerError(
        "Pemindai QR otomatis belum didukung di browser ini. Anda bisa langsung scan QR di meja menggunakan aplikasi kamera bawaan HP."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setScannerOpen(true);

      const detector = new window.BarcodeDetector({ formats: ["qr_code"] });

      const scanFrame = async () => {
        const video = videoRef.current;
        if (!video || !streamRef.current) return;
        if (video.readyState >= 2) {
          try {
            const barcodes = await detector.detect(video);
            if (barcodes.length > 0 && barcodes[0]?.rawValue) {
              handleQrDetected(barcodes[0].rawValue);
              return;
            }
          } catch {
            // Keep scanning next frame
          }
        }
        rafRef.current = requestAnimationFrame(() => {
          void scanFrame();
        });
      };

      window.setTimeout(() => {
        if (videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
          void videoRef.current.play();
          rafRef.current = requestAnimationFrame(() => {
            void scanFrame();
          });
        }
      }, 100);
    } catch {
      setScannerError(
        "Izin kamera ditolak atau kamera tidak tersedia. Anda dapat scan QR meja langsung dari kamera bawaan HP."
      );
      stopScanner();
    }
  };

  const selectedTable = tables.find((t) => t.id === selectedTableId) ?? null;
  const zones: Array<"Indoor" | "Bar" | "Outdoor"> = ["Indoor", "Bar", "Outdoor"];

  return (
    <div className="min-h-[100dvh] bg-[#F5F2EB] text-[#1E2822]">
      <header className="sticky top-0 z-20 border-b border-[#DFD9CC] bg-[#F5F2EB]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="Kembali ke beranda Layung Coffee"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#DFD9CC] bg-white text-[#1E2822] transition hover:border-[#1E2822]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-[#8F5318] uppercase">
                Verifikasi Meja
              </p>
              <h1 className="font-display text-2xl leading-none font-extrabold uppercase">
                Pesan dari Meja
              </h1>
            </div>
          </div>

          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#DFD9CC] bg-white px-4 py-2 text-xs font-semibold text-[#1E2822] transition hover:border-[#1E2822]"
          >
            Lihat Menu
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {!selectedTable ? (
          <div className="space-y-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl leading-[1.04] font-extrabold uppercase tracking-tight sm:text-4xl">
                Pilih Nomor Meja Anda
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#556058] sm:text-base">
                Pilih meja tempat Anda duduk, lalu lakukan konfirmasi dengan
                memindai QR code yang tertera di meja tersebut agar pesanan
                terkirim tepat ke meja Anda.
              </p>
            </div>

            <div className="space-y-6">
              {zones.map((zone) => {
                const zoneTables = tables.filter((t) => t.zone === zone);
                return (
                  <section key={zone}>
                    <div className="flex items-baseline justify-between border-b border-[#DFD9CC] pb-2">
                      <h3 className="font-display text-xl font-bold uppercase tracking-tight">
                        Area {zone}
                      </h3>
                      <span className="font-mono text-xs text-[#556058]">
                        {zoneTables.length} meja
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                      {zoneTables.map((table) => (
                        <button
                          key={table.id}
                          type="button"
                          onClick={() => {
                            setSelectedTableId(table.id);
                            setScannerError(null);
                            setMismatchTableId(null);
                          }}
                          className="group flex min-h-[96px] flex-col items-start justify-between rounded-2xl border border-[#DFD9CC] bg-white p-4 text-left transition hover:border-[#A86420] hover:shadow-xs active:scale-[0.98]"
                        >
                          <div className="flex w-full items-center justify-between">
                            <span className="font-mono text-lg font-bold text-[#1E2822]">
                              {table.tableNumber}
                            </span>
                            <QrCode
                              className="h-4 w-4 text-[#556058] transition group-hover:text-[#A86420]"
                              aria-hidden="true"
                            />
                          </div>
                          <div className="mt-2">
                            <p className="text-xs font-semibold text-[#1E2822]">
                              Area {table.zone}
                            </p>
                            <p className="text-[11px] text-[#556058]">
                              Kapasitas {table.capacity} kursi
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl">
            <button
              type="button"
              onClick={() => {
                stopScanner();
                setSelectedTableId(null);
                setMismatchTableId(null);
                setScannerError(null);
              }}
              className="mb-5 inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold text-[#556058] hover:text-[#1E2822]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Ganti Pilihan Meja</span>
            </button>

            <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#DFD9CC] bg-white p-6 shadow-xs md:grid-cols-12 sm:p-8">
              <div className="min-w-0 space-y-4 md:col-span-7">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-[#8F5318] uppercase">
                  <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Meja {selectedTable.tableNumber} · Area {selectedTable.zone}
                  </span>
                </div>

                <h2 className="font-display text-3xl leading-[1.02] font-extrabold uppercase sm:text-4xl">
                  Silakan Scan Barcode Meja {selectedTable.tableNumber}
                </h2>
                <p className="text-sm leading-relaxed text-[#556058]">
                  Untuk memastikan pesanan masuk ke meja yang tepat, pindai QR
                  code yang tertempel di Meja {selectedTable.tableNumber}. Setelah
                  terverifikasi, Anda langsung diarahkan ke tampilan aplikasi
                  pemesanan mobile Layung Coffee.
                </p>

                {verifiedTableId && (
                  <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                    <span>
                      Meja {verifiedTableId} terverifikasi! Mengarahkan ke aplikasi
                      pemesanan...
                    </span>
                  </div>
                )}

                {mismatchTableId && (
                  <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <p>
                        QR yang dipindai adalah <strong>Meja {mismatchTableId}</strong>,
                        berbeda dengan pilihan Anda ({selectedTable.tableNumber}).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => router.push(`/table/${mismatchTableId}`)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1E2822] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <span>Lanjut Pesan di Meja {mismatchTableId}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {scannerError && (
                  <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{scannerError}</span>
                  </div>
                )}

                {scannerOpen ? (
                  <div className="space-y-3">
                    <div className="relative overflow-hidden rounded-2xl border border-[#1E2822] bg-[#1E2822]">
                      <video
                        ref={videoRef}
                        playsInline
                        muted
                        className="aspect-square w-full object-cover"
                      />
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="h-48 w-48 rounded-2xl border-2 border-[#A86420]" />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={stopScanner}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-2.5 text-xs font-semibold text-[#1E2822]"
                    >
                      <StopCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Tutup Kamera Scanner</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col flex-wrap gap-2.5 pt-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => void startScanner()}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#A86420] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#8C5117]"
                    >
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      <span>Buka Kamera Scan QR</span>
                    </button>

                    <Link
                      href={`/table/${selectedTable.id}`}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#DFD9CC] bg-[#F5F2EB] px-4 py-3 text-xs font-semibold text-[#1E2822] transition hover:border-[#1E2822]"
                    >
                      <span>Simulasi Meja {selectedTable.tableNumber}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#DFD9CC] bg-[#F5F2EB] p-5 md:col-span-5">
                <p className="mb-3 text-center font-mono text-[11px] font-bold tracking-wider text-[#556058] uppercase">
                  QR Meja {selectedTable.tableNumber}
                </p>
                <TableQrCode
                  tableId={selectedTable.id}
                  zone={selectedTable.zone}
                  size={176}
                  showActions={false}
                />
                <p className="mt-3 text-center text-[11px] leading-relaxed text-[#556058]">
                  Atau scan QR ini langsung memakai kamera HP Anda.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
