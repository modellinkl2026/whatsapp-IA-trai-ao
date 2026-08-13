import crypto from "node:crypto";
import { supabase, isSupabase as supabaseMode } from "@/lib/data/supabase";
import { getUserByEmail, getUserById, createUser, updateUser, type User, type UserRow } from "@/lib/data";
import { nowIso } from "@/lib/format";

const SESSION_COOKIE = "mb_session";
const SESSION_TTL = 60 * 60 * 24 * 30; // 30 dias

const SECRET =
  process.env.AUTH_SECRET ??
  "dev-secret-change-me-in-production-9f8a7b6c5d4e3f2a1b0c";

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function isNode(): boolean {
  return typeof process !== "undefined" && Boolean(process.versions?.node);
}

export async function hashPassword(password: string): Promise<string> {
  if (isNode()) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return `scrypt:${salt}:${hash}`;
  }
  // fallback (WebCrypto) para ambientes sem scrypt — modo local/dev apenas
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(`${salt}${password}`), { name: "PBKDF2", hash: "SHA-256" }, false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 100_000, hash: "SHA-256" }, key, 512);
  return `pbkdf2:${salt}:${Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, salt, hash] = stored.split(":");
  if (algo === "scrypt") {
    const candidate = crypto.scryptSync(password, salt, 64).toString("hex");
    return candidate === hash;
  }
  if (algo === "pbkdf2") {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(`${salt}${password}`), { name: "PBKDF2", hash: "SHA-256" }, false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 100_000, hash: "SHA-256" }, key, 512);
    const candidate = Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, "0")).join("");
    return candidate === hash;
  }
  return false;
}

// ── Tokens locais ──

function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

export async function createSessionToken(userId: string): Promise<string> {
  const payload = `${userId}.${Date.now() + SESSION_TTL * 1000}`;
  const sig = await hmac(payload);
  return `${payload}.${sig}`;
}

export async function verifySessionToken(token: string): Promise<string | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expiry, sig] = parts;
  const expected = await hmac(`${userId}.${expiry}`);
  if (sig !== expected) return null;
  if (Number(expiry) < Date.now()) return null;
  return userId;
}

export function sessionCookie(token: string): string {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL}`;
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

// ── API de autenticação unificada ──

export async function getSessionUser(request: Request): Promise<User | null> {
  const cookies = parseCookies(request.headers.get("cookie"));
  if (supabaseMode) {
    const token = cookies["sb_access_token"];
    if (!token) return null;
    const { data } = await supabase.auth.getUser(token);
    if (!data.user) return null;
    const { data: user } = await getUserByEmail(data.user.email ?? "");
    return user;
  }
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const userId = await verifySessionToken(token);
  if (!userId) return null;
  const { data: user } = await getUserById(userId);
  return user;
}

export async function signIn(email: string, password: string): Promise<{ user: User | null; error: string | null; session?: { accessToken: string; refreshToken: string } }> {
  if (supabaseMode) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) return { user: null, error: error?.message ?? "Falha no login" };
    const { data: user } = await getUserByEmail(email);
    if (!user) return { user: null, error: "Conta não encontrada" };
    if (user.status === "blocked") return { user: null, error: "Conta bloqueada" };
    return {
      user,
      session: { accessToken: data.session.access_token, refreshToken: data.session.refresh_token },
    };
  }
  const { data: row } = await getUserByEmail(email);
  if (!row || !row.password_hash) return { user: null, error: "E-mail ou senha incorretos" };
  const valid = await verifyPassword(password, row.password_hash);
  if (!valid) return { user: null, error: "E-mail ou senha incorretos" };
  if (row.status === "blocked") return { user: null, error: "Conta bloqueada" };
  const { password_hash, ...user } = row;
  return { user };
}

export async function signUp(name: string, email: string, password: string): Promise<{ user: User | null; error: string | null; session?: { accessToken: string; refreshToken: string } }> {
  const existing = await getUserByEmail(email);
  if (existing.data) return { user: null, error: "Este e-mail já está cadastrado" };
  if (password.length < 6) return { user: null, error: "A senha deve ter pelo menos 6 caracteres" };

  if (supabaseMode) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { user: null, error: error.message };
    if (!data.session) return { user: null, error: "Confirme seu e-mail para continuar" };
    const passwordHash = await hashPassword(password);
    const { data: user } = await createUser({ name, email, passwordHash, role: "owner" });
    return { user, session: { accessToken: data.session.access_token, refreshToken: data.session.refresh_token } };
  }
  const passwordHash = await hashPassword(password);
  const { data: user } = await createUser({ name, email, passwordHash, role: "owner" });
  return { user };
}

export async function signOut(request: Request): Promise<void> {
  if (supabaseMode) {
    const cookies = parseCookies(request.headers.get("cookie"));
    const token = cookies["sb_access_token"];
    if (token) await supabase.auth.signOut(token);
  }
}

// ── Recuperação de senha (modo local: retorna token; modo supabase: envia e-mail) ──

export async function requestPasswordReset(email: string): Promise<{ ok: boolean; token?: string; error?: string }> {
  const { data: row } = await getUserByEmail(email);
  if (!row) return { ok: false, error: "Nenhuma conta encontrada com este e-mail" };
  if (supabaseMode) {
    const origin = process.env.APP_URL ?? "http://localhost:3000";
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/reset-password` });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }
  const token = await createSessionToken(row.id);
  await updateUser(row.id, { status: "active" } as never).catch(() => undefined);
  return { ok: true, token };
}

export async function resetPassword(token: string, newPassword: string): Promise<{ ok: boolean; error?: string }> {
  if (newPassword.length < 6) return { ok: false, error: "A senha deve ter pelo menos 6 caracteres" };
  if (supabaseMode) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }
  const userId = await verifySessionToken(token);
  if (!userId) return { ok: false, error: "Link inválido ou expirado" };
  const passwordHash = await hashPassword(newPassword);
  await localSetPassword(userId, passwordHash);
  return { ok: true };
}

async function localSetPassword(userId: string, passwordHash: string) {
  const m = await import("@/lib/data");
  await m.updateUserRawPassword(userId, passwordHash);
}

export function nowIsoForAuth(): string {
  return nowIso();
}

export function isSupabaseAuth(): boolean {
  return supabaseMode;
}

export function supabaseSessionCookies(session: { accessToken: string; refreshToken: string }): string[] {
  const maxAge = 60 * 60 * 24 * 30;
  return [
    `sb_access_token=${session.accessToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`,
    `sb_refresh_token=${session.refreshToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`,
  ];
}

export function clearSupabaseCookies(): string[] {
  return [
    `sb_access_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
    `sb_refresh_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
  ];
}