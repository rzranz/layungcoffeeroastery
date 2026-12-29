import { NextRequest, NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { StoreError, updateCareerApplicationStatus } from "@/lib/store";
import type { CareerApplicationStatus } from "@/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Login admin diperlukan untuk memperbarui status pelamar." },
        { status: 401 }
      );
    }
    const { id } = await context.params;
    const body = (await request.json()) as { status?: CareerApplicationStatus };
    if (!body.status) {
      return NextResponse.json(
        { error: "Status lamaran wajib diisi." },
        { status: 400 }
      );
    }
    const application = updateCareerApplicationStatus(id, body.status);
    return NextResponse.json({ application });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("PATCH /api/careers/applications/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status lamaran." },
      { status: 500 }
    );
  }
}
