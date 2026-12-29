import { NextRequest, NextResponse } from "next/server";
import { StoreError, deleteMenuItem, updateMenuItem } from "@/lib/store";
import type { UpdateMenuItemInput } from "@/types";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as UpdateMenuItemInput;
    const item = updateMenuItem(id, body);
    return NextResponse.json({ item });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("PATCH /api/menu/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui menu." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const result = deleteMenuItem(id);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("DELETE /api/menu/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus menu." },
      { status: 500 }
    );
  }
}
