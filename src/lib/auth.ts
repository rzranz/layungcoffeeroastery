import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { AdminRole, AuthUser } from "@/types";

export const SESSION_COOKIE_NAME = "layung_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

interface ConfiguredAccount {
  email: string;
  password: string;
  name: string;
  role: AdminRole;
}

interface SessionPayload {
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    "layung-dev-fallback-secret-set-AUTH_SECRET-in-vercel"
  );
}

export function getConfiguredAdminAccounts(): ConfiguredAccount[] {
  return [
    {
      email: (
        process.env.SUPERADMIN_EMAIL?.trim() || "superadmin@layungcoffee.id"
      ).toLowerCase(),
      password: process.env.SUPERADMIN_PASSWORD?.trim() || "LayungSuper#2026",
      name: process.env.SUPERADMIN_NAME?.trim() || "Superadmin Layung",
      role: "superadmin",
    },
    {
      email: (
        process.env.ADMIN_OPS_EMAIL?.trim() || "operasional@layungcoffee.id"
      ).toLowerCase(),
      password: process.env.ADMIN_OPS_PASSWORD?.trim() || "LayungOps#2026",
      name: process.env.ADMIN_OPS_NAME?.trim() || "Admin Operasional",
      role: "admin_operasional",
    },
  ];
}

export function isUsingDefaultDemoCredentials(): boolean {
  return (
    !process.env.SUPERADMIN_PASSWORD?.trim() ||
    !process.env.ADMIN_OPS_PASSWORD?.trim()
  );
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf-8");
  const bufB = Buffer.from(b, "utf-8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function authenticateAdmin(
  email: string,
  password: string
): AuthUser | null {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) return null;

  const accounts = getConfiguredAdminAccounts();
  for (const acc of accounts) {
    if (
      acc.email === normalizedEmail &&
      timingSafeMatch(acc.password, password)
    ) {
      return {
        email: acc.email,
        name: acc.name,
        role: acc.role,
      };
    }
  }
  return null;
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: AuthUser): string {
  const payload: SessionPayload = {
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString(
    "base64url"
  );
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AuthUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  const expectedSig = signPayload(encoded);
  if (!timingSafeMatch(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as SessionPayload;
    if (
      !parsed ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    if (
      parsed.role !== "superadmin" &&
      parsed.role !== "admin_operasional"
    ) {
      return null;
    }
    return {
      email: parsed.email,
      name: parsed.name,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

export async function getServerAdminSession(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getDatabaseStatus(): {
  configured: boolean;
  provider: string;
} {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { configured: true, provider: "Supabase PostgreSQL" };
  }
  if (process.env.DATABASE_URL) {
    return { configured: true, provider: "PostgreSQL (DATABASE_URL)" };
  }
  return {
    configured: false,
    provider: process.env.VERCEL
      ? "Temporary /tmp JSON (Perlu Database untuk Produksi)"
      : "Local data/store.json (Development)",
  };
}
