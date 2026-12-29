"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import Link from "next/link";

interface TableQrCodeProps {
  tableId: string;
  zone?: string;
  size?: number;
  showActions?: boolean;
  showUrl?: boolean;
  showOpenLink?: boolean;
  compact?: boolean;
}

export default function TableQrCode({
  tableId,
  zone,
  size = 220,
  showActions = true,
  showUrl = true,
  showOpenLink = true,
  compact = false,
}: TableQrCodeProps) {
  const [dataUrl, setDataUrl] = useState<string>("");
  const [targetUrl, setTargetUrl] = useState<string>(`/table/${tableId}`);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const fullUrl = origin ? `${origin}/table/${tableId}` : `/table/${tableId}`;
    setTargetUrl(fullUrl);

    let cancelled = false;
    QRCode.toDataURL(fullUrl, {
      width: Math.max(size * 2, 440),
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#1E2822",
        light: "#FFFFFF",
      },
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl("");
      });

    return () => {
      cancelled = true;
    };
  }, [tableId, size]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleDownload = () => {
    if (!dataUrl) return;
    const canvas = document.createElement("canvas");
    const cardW = 720;
    const cardH = 920;
    canvas.width = cardW;
    canvas.height = cardH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm paper card background
    ctx.fillStyle = "#F5F2EB";
    ctx.fillRect(0, 0, cardW, cardH);

    // Top dark espresso header
    ctx.fillStyle = "#1E2822";
    ctx.fillRect(0, 0, cardW, 180);

    // Accent bar
    ctx.fillStyle = "#A86420";
    ctx.fillRect(0, 180, cardW, 10);

    // Brand text
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.font = "700 40px sans-serif";
    ctx.fillText("LAYUNG COFFEE ROASTERY", cardW / 2, 86);
    ctx.fillStyle = "#A86420";
    ctx.font = "600 22px sans-serif";
    ctx.fillText("SCAN UNTUK PESAN DARI MEJA", cardW / 2, 134);

    // QR white box
    const qrBoxSize = 460;
    const qrX = (cardW - qrBoxSize) / 2;
    const qrY = 230;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(qrX, qrY, qrBoxSize, qrBoxSize);
    ctx.strokeStyle = "#DFD9CC";
    ctx.lineWidth = 4;
    ctx.strokeRect(qrX, qrY, qrBoxSize, qrBoxSize);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, qrX + 20, qrY + 20, qrBoxSize - 40, qrBoxSize - 40);

      // Table label
      ctx.fillStyle = "#1E2822";
      ctx.font = "800 54px sans-serif";
      ctx.fillText(`MEJA ${tableId}`, cardW / 2, 768);

      if (zone) {
        ctx.fillStyle = "#556058";
        ctx.font = "600 24px sans-serif";
        ctx.fillText(`Area ${zone} · Arcamanik, Bandung`, cardW / 2, 814);
      }

      ctx.fillStyle = "#556058";
      ctx.font = "500 18px monospace";
      ctx.fillText(targetUrl, cardW / 2, 868);

      const link = document.createElement("a");
      link.download = `layung-qr-meja-${tableId.toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = dataUrl;
  };

  return (
    <div className="flex w-full min-w-0 flex-col items-center">
      <div
        className={`flex max-w-full items-center justify-center rounded-2xl border border-[#DFD9CC] bg-white ${
          compact ? "p-2" : "p-3.5 shadow-xs"
        }`}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR Code pemesanan Meja ${tableId}`}
            width={size}
            height={size}
            className="block h-auto max-w-full rounded-lg"
            style={{ width: size, height: size }}
          />
        ) : (
          <div
            className="max-w-full animate-pulse rounded-lg bg-[#DFD9CC]/60"
            style={{ width: size, height: size }}
            aria-label="Membuat QR code"
          />
        )}
      </div>

      {showUrl && (
        <p
          title={targetUrl}
          className="mt-2.5 w-full max-w-full truncate px-1 text-center font-mono text-[11px] text-[#556058]"
        >
          {targetUrl}
        </p>
      )}

      {showActions && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!dataUrl}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#1E2822] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2C2A28] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Unduh PNG</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DFD9CC] bg-white px-4 py-2 text-xs font-semibold text-[#1E2822] transition hover:border-[#1E2822]/40"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Salin Link</span>
              </>
            )}
          </button>

          {showOpenLink && (
            <Link
              href={`/table/${tableId}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DFD9CC] bg-white px-4 py-2 text-xs font-semibold text-[#1E2822] transition hover:border-[#1E2822]/40"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Buka</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
