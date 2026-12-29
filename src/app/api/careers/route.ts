import { NextRequest, NextResponse } from "next/server";
import { getServerAdminSession } from "@/lib/auth";
import { StoreError, createCareerJob, getCareerJobs } from "@/lib/store";
import type { CreateCareerJobInput } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const onlyOpen = searchParams.get("open") === "true";
    const jobs = getCareerJobs({ onlyOpen });
    return NextResponse.json({ jobs, total: jobs.length });
  } catch (error) {
    console.error("GET /api/careers error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar lowongan." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerAdminSession();
    if (!session) {
      return NextResponse.json(
        { error: "Login admin diperlukan untuk menambah lowongan." },
        { status: 401 }
      );
    }
    const body = (await request.json()) as CreateCareerJobInput;
    const job = createCareerJob(body);
    return NextResponse.json({ job }, { status: 201 });
  } catch (error) {
    if (error instanceof StoreError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    console.error("POST /api/careers error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan lowongan baru." },
      { status: 500 }
    );
  }
}
