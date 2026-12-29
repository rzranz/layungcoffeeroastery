import { NextRequest, NextResponse } from "next/server";
import { createQrisCharge } from "@/lib/payment-gateway";
import { getCmsSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      orderNumber?: string;
      amount?: number;
      customerName?: string;
    };

    const amount = Math.round(Number(body.amount));
    if (!body.orderNumber || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Data orderNumber dan nominal pembayaran wajib valid." },
        { status: 400 }
      );
    }

    const cms = getCmsSettings();
    const charge = await createQrisCharge({
      orderNumber: body.orderNumber,
      amount,
      customerName: body.customerName?.trim() || "Tamu Layung",
      provider: cms.paymentConfig.qrisProvider,
    });

    return NextResponse.json({ charge }, { status: 201 });
  } catch (error) {
    console.error("POST /api/payments/qris error:", error);
    return NextResponse.json(
      { error: "Gagal membuat transaksi QRIS." },
      { status: 500 }
    );
  }
}
