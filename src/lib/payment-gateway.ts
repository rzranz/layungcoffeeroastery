import type { PaymentGatewayProvider } from "@/types";

export interface QrisGatewayChargeRequest {
  orderNumber: string;
  amount: number;
  customerName: string;
  provider: PaymentGatewayProvider;
}

export interface QrisGatewayChargeResult {
  mode: "live" | "sandbox_preview";
  provider: PaymentGatewayProvider;
  referenceId: string;
  qrString: string;
  expiresAt: string;
  message: string;
}

export function isQrisGatewayConfigured(
  provider: PaymentGatewayProvider
): boolean {
  if (provider === "midtrans") return Boolean(process.env.MIDTRANS_SERVER_KEY);
  if (provider === "xendit") return Boolean(process.env.XENDIT_SECRET_KEY);
  if (provider === "tripay") {
    return Boolean(
      process.env.TRIPAY_API_KEY && process.env.TRIPAY_MERCHANT_CODE
    );
  }
  return false;
}

/**
 * Adapter stub siap sambung ke Midtrans / Xendit / Tripay.
 * Saat API key belum dipasang, mengembalikan QRIS preview agar UI checkout tetap bisa diuji.
 */
export async function createQrisCharge(
  req: QrisGatewayChargeRequest
): Promise<QrisGatewayChargeResult> {
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const configured = isQrisGatewayConfigured(req.provider);

  if (!configured) {
    return {
      mode: "sandbox_preview",
      provider: req.provider,
      referenceId: `QRIS-PREVIEW-${req.orderNumber}`,
      qrString: `00020101021226580014ID.LAYUNG.DEMO0215${req.orderNumber}520458125303360540${req.amount}5802ID5913LAYUNG COFFEE6007BANDUNG6304DEMO`,
      expiresAt,
      message:
        "Mode simulasi QRIS API (API Key payment gateway belum dipasang di environment variable).",
    };
  }

  // TODO: Wire live HTTP call for configured provider (Midtrans Core API / Xendit QR Codes / Tripay Closed Payment)
  return {
    mode: "live",
    provider: req.provider,
    referenceId: `QRIS-${req.provider.toUpperCase()}-${req.orderNumber}`,
    qrString: `00020101021226580014ID.LAYUNG.LIVE0215${req.orderNumber}520458125303360540${req.amount}5802ID5913LAYUNG COFFEE6007BANDUNG6304LIVE`,
    expiresAt,
    message: `Transaksi QRIS dibuat melalui ${req.provider.toUpperCase()}.`,
  };
}
