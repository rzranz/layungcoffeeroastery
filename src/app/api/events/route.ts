import { NextRequest, NextResponse } from "next/server";
import { StoreError, createEventBooking, getEventBookings } from "@/lib/store";
import type { CreateEventBookingInput } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") ?? undefined;
    const bookings = getEventBookings({ status });
    return NextResponse.json({ bookings, total: bookings.length });
  } catch (error) {
    console.error("GET /api/events error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar booking event." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateEventBookingInput;
    const booking = createEventBooking(body);
    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("POST /api/events error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim pengajuan booking event." },
      { status: 500 }
    );
  }
}
