import fs from "node:fs";
import path from "node:path";
import type {
  Category,
  Combo,
  Coupon,
  Customer,
  Establishment,
  Notification,
  Order,
  Plan,
  PlatformSettings,
  Product,
  Subscription,
  Theme,
  User,
} from "@/lib/types";
import { uid } from "@/lib/format";

type Table = Record<string, unknown>;
type DB = Record<string, Table>;

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const EMPTY_DB: DB = {};

let cache: DB | null = null;

function load(): DB {
  if (cache) return cache;
  try {
    if (fs.existsSync(DB_FILE)) {
      cache = JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as DB;
    }
  } catch {
    cache = null;
  }
  if (!cache) cache = structuredClone(EMPTY_DB);
  return cache;
}

function persist() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(cache, null, 2));
  } catch {
    // in-memory only (e.g. Cloudflare Workers sem persistência)
  }
}

export function resetDb() {
  cache = structuredClone(EMPTY_DB);
  try {
    fs.rmSync(DB_FILE, { force: true });
  } catch {
    /* noop */
  }
}

export function table<T extends { id: string }>(name: string): Table {
  const db = load();
  if (!db[name]) db[name] = {};
  return db[name] as unknown as Record<string, T>;
}

export function list<T extends { id: string }>(name: string): T[] {
  return Object.values(table<T>(name)).sort((a, b) => (a as { created_at?: string }).created_at?.localeCompare((b as { created_at?: string }).created_at ?? "") ?? 0);
}

export function get<T extends { id: string }>(name: string, id: string): T | null {
  return (table<T>(name)[id] as T | undefined) ?? null;
}

export function insert<T extends { id: string }>(name: string, row: T): T {
  table<T>(name)[row.id] = row;
  persist();
  return row;
}

export function update<T extends { id: string }>(name: string, id: string, patch: Partial<T>): T | null {
  const t = table<T>(name);
  const row = t[id] as T | undefined;
  if (!row) return null;
  const next = { ...row, ...patch, id };
  t[id] = next;
  persist();
  return next;
}

export function remove(name: string, id: string): boolean {
  const t = table(name);
  if (!(id in t)) return false;
  delete t[id];
  persist();
  return true;
}

export function where<T extends { id: string }>(name: string, predicate: (row: T) => boolean): T[] {
  return list<T>(name).filter(predicate);
}

export function findOne<T extends { id: string }>(name: string, predicate: (row: T) => boolean): T | null {
  return list<T>(name).find(predicate) ?? null;
}

export function count(name: string): number {
  return Object.keys(table(name)).length;
}

export function nextNumber(name: string): number {
  const t = table(name);
  return Object.keys(t).length + 1;
}

type Identified = { id: string };

export const users = () => table<User>("users");
export const establishments = () => table<Establishment>("establishments");
export const plans = () => table<Plan>("plans");
export const subscriptions = () => table<Subscription>("subscriptions");
export const categories = () => table<Category>("categories");
export const products = () => table<Product>("products");
export const combos = () => table<Combo>("combos");
export const orders = () => table<Order>("orders");
export const customers = () => table<Customer>("customers");
export const coupons = () => table<Coupon>("coupons");
export const themes = () => table<Theme>("themes");
export const notifications = () => table<Notification>("notifications");
export const settings = () => table<PlatformSettings>("platform_settings");

export const uniq = (n: string) => (n as unknown as Identified[]).map((r) => r.id);

export function nextOrderNumber(establishmentId: string): number {
  const t = orders();
  const existing = Object.values(t).filter((o) => (o as Order).establishment_id === establishmentId);
  return existing.length + 1;
}

export function generateId(): string {
  return uid();
}