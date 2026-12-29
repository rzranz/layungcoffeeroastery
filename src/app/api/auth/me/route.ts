import { NextResponse } from "next/server";
import {
  getDatabaseStatus,
  getServerAdminSession,
  isUsingDefaultDemoCredentials,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getServerAdminSession();
  if (!user) {
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
        usingDemoCredentials: isUsingDefaultDemoCredentials(),
      },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    user,
    usingDemoCredentials: isUsingDefaultDemoCredentials(),
    database: getDatabaseStatus(),
  });
}
