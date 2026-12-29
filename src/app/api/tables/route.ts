import { NextResponse } from "next/server";
import { getTables } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tables = getTables();
    return NextResponse.json({ tables, total: tables.length });
  } catch (error) {
    console.error("GET /api/tables error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data meja." },
      { status: 500 }
    );
  }
}
