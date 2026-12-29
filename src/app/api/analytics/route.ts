import { NextResponse } from "next/server";
import { getAnalytics } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const analytics = getAnalytics();
    return NextResponse.json({ analytics });
  } catch (error) {
    console.error("GET /api/analytics error:", error);
    return NextResponse.json(
      { error: "Gagal memuat ringkasan shift." },
      { status: 500 }
    );
  }
}
