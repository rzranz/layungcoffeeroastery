import { NextRequest, NextResponse } from "next/server";
import { createOrder, getOrders, StoreError } from "@/lib/store";
import type {
  CreateOrderInput,
  OrderSource,
  OrderStatus,
  PaymentStatus,
} from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as OrderStatus | null;
    const paymentStatus = searchParams.get("paymentStatus") as PaymentStatus | null;
    const tableId = searchParams.get("tableId") ?? undefined;
    const source = searchParams.get("source") as OrderSource | null;

    const orders = getOrders({
      status: status ?? undefined,
      paymentStatus: paymentStatus ?? undefined,
      tableId,
      source: source ?? undefined,
    });

    return NextResponse.json({ orders, total: orders.length });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pesanan." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderInput;
    const order = createOrder(body);
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Gagal membuat pesanan baru." },
      { status: 500 }
    );
  }
}
