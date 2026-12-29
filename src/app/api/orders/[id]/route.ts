import { NextRequest, NextResponse } from "next/server";
import { StoreError, updateOrder } from "@/lib/store";
import type { UpdateOrderInput } from "@/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateOrderInput;
    const order = updateOrder(id, body);
    return NextResponse.json({ order });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui pesanan." },
      { status: 500 }
    );
  }
}
