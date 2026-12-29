import { NextRequest, NextResponse } from "next/server";
import { StoreError, updateTable } from "@/lib/store";
import type { UpdateTableInput } from "@/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateTableInput;
    const table = updateTable(id, body);
    return NextResponse.json({ table });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("PATCH /api/tables/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status meja." },
      { status: 500 }
    );
  }
}
