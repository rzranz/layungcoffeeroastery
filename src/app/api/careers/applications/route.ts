import { NextRequest, NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import {
  StoreError,
  createCareerApplication,
  getCareerApplications,
} from "@/lib/store";
import type { CreateCareerApplicationInput } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Login admin diperlukan untuk melihat data pelamar." },
        { status: 401 }
      );
    }
    const applications = getCareerApplications();
    return NextResponse.json({ applications, total: applications.length });
  } catch (error) {
    console.error("GET /api/careers/applications error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pelamar." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateCareerApplicationInput;
    const application = createCareerApplication(body);
    return NextResponse.json({ application }, { status: 201 });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("POST /api/careers/applications error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim lamaran." },
      { status: 500 }
    );
  }
}
