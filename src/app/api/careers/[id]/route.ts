import { NextRequest, NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { StoreError, deleteCareerJob, updateCareerJob } from "@/lib/store";
import type { UpdateCareerJobInput } from "@/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Login admin diperlukan untuk mengubah lowongan." },
        { status: 401 }
      );
    }
    const { id } = await context.params;
    const body = (await request.json()) as UpdateCareerJobInput;
    const job = updateCareerJob(id, body);
    return NextResponse.json({ job });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("PATCH /api/careers/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui lowongan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Login admin diperlukan untuk menghapus lowongan." },
        { status: 401 }
      );
    }
    const { id } = await context.params;
    deleteCareerJob(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("DELETE /api/careers/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus lowongan." },
      { status: 500 }
    );
  }
}
