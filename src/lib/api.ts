import { getSessionUser } from "@/lib/auth";
import type { Establishment, User } from "@/lib/types";

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

export function okResponse<T>(data: T): Response {
  return json({ ok: true, data });
}

export function errorResponse(message: string, status = 400): Response {
  return json({ ok: false, error: message }, status);
}

export async function readBody<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new Error("Body inválido");
  }
}

export async function requireUser(request: Request): Promise<User | null> {
  return getSessionUser(request);
}

export async function requireOwner(request: Request): Promise<User | null> {
  const user = await getSessionUser(request);
  if (!user || user.role !== "owner") return null;
  return user;
}

export async function requireSuperAdmin(request: Request): Promise<User | null> {
  const user = await getSessionUser(request);
  if (!user || user.role !== "super_admin") return null;
  return user;
}

export async function getOwnedEstablishment(request: Request, establishmentId?: string | null): Promise<Establishment | null> {
  const user = await requireOwner(request);
  if (!user || !establishmentId) return null;
  const { getEstablishment } = await import("@/lib/data");
  const { data } = await getEstablishment(establishmentId);
  if (!data || data.user_id !== user.id) return null;
  return data;
}

export function isPublicSlug(slug: string): boolean {
  return /^[a-z0-9]{3,40}$/.test(slug);
}

// Rate limiter básico em memória (por IP)
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(request: Request, max = 30, windowMs = 60_000): boolean {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  if (entry.count > max) return false;
  return true;
}

export function publicUrl(path: string): string {
  const origin = process.env.APP_URL ?? "http://localhost:3000";
  return `${origin.replace(/\/$/, "")}${path}`;
}