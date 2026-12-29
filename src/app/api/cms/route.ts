import { NextRequest, NextResponse } from "next/server";
import { StoreError, getCmsSettings, updateCmsSettings } from "@/lib/store";
import type { CmsStoreSettings } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = getCmsSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("GET /api/cms error:", error);
    return NextResponse.json(
      { error: "Gagal memuat pengaturan CMS." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<CmsStoreSettings>;
    const settings = updateCmsSettings(body);
    return NextResponse.json({ settings });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("PATCH /api/cms error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui pengaturan CMS." },
      { status: 500 }
    );
  }
}
