import { NextRequest, NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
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
    const session = await getServerAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Sesi admin tidak valid. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as Partial<CmsStoreSettings>;
    if (body.paymentConfig !== undefined && session.role !== "superadmin") {
      return NextResponse.json(
        { error: "Hanya Superadmin yang dapat mengubah rekening & konfigurasi pembayaran." },
        { status: 403 }
      );
    }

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
