import { NextRequest, NextResponse } from "next/server";
import { StoreError, createMenuItem, getMenu } from "@/lib/store";
import type { CreateMenuItemInput, MenuCategory } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") as MenuCategory | "All" | null;
    const search = searchParams.get("search") ?? undefined;
    const availableParam = searchParams.get("available");
    const available =
      availableParam === "true"
        ? true
        : availableParam === "false"
        ? false
        : undefined;

    const items = getMenu({
      category: category ?? undefined,
      search,
      available,
    });

    return NextResponse.json({ items, total: items.length });
  } catch (error) {
    console.error("GET /api/menu error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar menu." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateMenuItemInput;
    const item = createMenuItem(body);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("POST /api/menu error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan menu baru." },
      { status: 500 }
    );
  }
}
