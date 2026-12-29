import { NextRequest, NextResponse } from "next/server";
import { StoreError, updateEventBooking } from "@/lib/store";
import type { UpdateEventBookingInput } from "@/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateEventBookingInput;
    const booking = updateEventBooking(id, body);
    return NextResponse.json({ booking });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("PATCH /api/events/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui booking event." },
      { status: 500 }
    );
  }
}
