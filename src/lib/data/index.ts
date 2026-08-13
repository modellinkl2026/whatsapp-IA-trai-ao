import { supabase, IS_SUPABASE } from "@/lib/data/supabase";
import * as local from "@/lib/data/local";
import type {
  Category,
  Combo,
  Coupon,
  Customer,
  Establishment,
  Notification,
  Order,
  OrderStatus,
  Plan,
  PlatformSettings,
  Product,
  Subscription,
  Theme,
  User,
} from "@/lib/types";
import { nowIso, uid } from "@/lib/format";

export const isSupabase = IS_SUPABASE;

type Err = { message: string };

function toErr(e: unknown): Err {
  const message = typeof e === "object" && e !== null && "message" in e ? String((e as { message: unknown }).message) : "Erro inesperado";
  return { message };
}

export type Result<T> = { data: T | null; error: Err | null };

function ok<T>(data: T): Result<T> {
  return { data, error: null };
}

function fail<T>(message: string): Result<T> {
  return { data: null, error: { message } };
}

export type UserRow = User & { password_hash: string | null };

// ─────────────────────────── USERS ───────────────────────────

export async function createUser(input: { name: string; email: string; passwordHash?: string | null; role?: User["role"] }): Promise<Result<User>> {
  const user: User = {
    id: uid(),
    name: input.name,
    email: input.email.toLowerCase(),
    role: input.role ?? "owner",
    status: "active",
    created_at: nowIso(),
  };
  const row: UserRow = { ...user, password_hash: input.passwordHash ?? null };
  if (isSupabase) {
    const { error } = await supabase.from("users").insert(row);
    if (error) return fail(error.message);
  } else {
    local.insert<UserRow>("users", row);
  }
  return ok(user);
}

export async function getUserById(id: string): Promise<Result<User>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("users").select("*").eq("id", id).maybeSingle();
    if (error) return fail(error.message);
    if (!data) return fail("Usuário não encontrado");
    const { password_hash, ...u } = data as UserRow;
    return ok(u);
  }
  const row = local.get<UserRow>("users", id);
  if (!row) return fail("Usuário não encontrado");
  const { password_hash, ...u } = row;
  return ok(u);
}

export async function getUserByEmail(email: string): Promise<Result<UserRow | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("users").select("*").eq("email", email.toLowerCase()).maybeSingle();
    if (error) return fail(error.message);
    return ok((data as UserRow | null) ?? null);
  }
  return ok(local.findOne<UserRow>("users", (u) => u.email === email.toLowerCase()) ?? null);
}

export async function updateUser(id: string, patch: Partial<User>): Promise<Result<User>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("users").update(patch).eq("id", id).select().single();
    if (error) return fail(error.message);
    return ok(data as User);
  }
  const row = local.update<User>("users", id, patch);
  if (!row) return fail("Usuário não encontrado");
  return ok(row);
}

export async function updateUserRawPassword(id: string, passwordHash: string): Promise<Result<boolean>> {
  if (isSupabase) {
    const { error } = await supabase.from("users").update({ password_hash: passwordHash }).eq("id", id);
    if (error) return fail(error.message);
  } else {
    const row = local.get<UserRow>("users", id);
    if (!row) return fail("Usuário não encontrado");
    local.update<UserRow>("users", id, { ...row, password_hash: passwordHash });
  }
  return ok(true);
}

export async function listUsers(): Promise<Result<User[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("users").select("*").order("created_at", { ascending: false });
    if (error) return fail(error.message);
    return ok((data ?? []).map(({ password_hash, ...u }) => u as User));
  }
  return ok(local.list<User>("users"));
}

// ─────────────────────────── PLANS / SUBSCRIPTIONS ───────────────────────────

export async function listPlans(): Promise<Result<Plan[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("plans").select("*").order("price");
    if (error) return fail(error.message);
    return ok((data ?? []) as Plan[]);
  }
  return ok(local.list<Plan>("plans"));
}

export async function getPlanBySlug(slug: string): Promise<Result<Plan>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("plans").select("*").eq("slug", slug).maybeSingle();
    if (error) return fail(error.message);
    if (!data) return fail("Plano não encontrado");
    return ok(data as Plan);
  }
  const plan = local.findOne<Plan>("plans", (p) => p.slug === slug);
  if (!plan) return fail("Plano não encontrado");
  return ok(plan);
}

export async function savePlan(plan: Plan): Promise<Result<Plan>> {
  if (isSupabase) {
    const { error } = await supabase.from("plans").upsert(plan);
    if (error) return fail(error.message);
  } else {
    local.insert<Plan>("plans", plan);
  }
  return ok(plan);
}

export async function getSubscriptionByUser(userId: string): Promise<Result<Subscription | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("subscriptions").select("*").eq("user_id", userId).maybeSingle();
    if (error) return fail(error.message);
    return ok(data as Subscription | null);
  }
  return ok(local.findOne<Subscription>("subscriptions", (s) => s.user_id === userId) ?? null);
}

export async function upsertSubscription(sub: Subscription): Promise<Result<Subscription>> {
  if (isSupabase) {
    const { error } = await supabase.from("subscriptions").upsert(sub);
    if (error) return fail(error.message);
  } else {
    local.insert<Subscription>("subscriptions", sub);
  }
  return ok(sub);
}

export async function listSubscriptions(): Promise<Result<Subscription[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("subscriptions").select("*");
    if (error) return fail(error.message);
    return ok((data ?? []) as Subscription[]);
  }
  return ok(local.list<Subscription>("subscriptions"));
}

// ─────────────────────────── ESTABLISHMENTS ───────────────────────────

export async function createEstablishment(input: Omit<Establishment, "id" | "created_at">): Promise<Result<Establishment>> {
  const est: Establishment = { ...input, id: uid(), created_at: nowIso() };
  if (isSupabase) {
    const { error } = await supabase.from("establishments").insert(est);
    if (error) return fail(error.message);
  } else {
    local.insert("establishments", est);
  }
  return ok(est);
}

export async function getEstablishment(id: string): Promise<Result<Establishment | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("establishments").select("*").eq("id", id).maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Establishment | null) ?? null);
  }
  return ok(local.get<Establishment>("establishments", id));
}

export async function getEstablishmentBySlug(slug: string): Promise<Result<Establishment | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("establishments").select("*").eq("slug", slug).maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Establishment | null) ?? null);
  }
  return ok(local.findOne<Establishment>("establishments", (e) => e.slug === slug) ?? null);
}

export async function updateEstablishment(id: string, patch: Partial<Establishment>): Promise<Result<Establishment | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("establishments").update(patch).eq("id", id).select().maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Establishment | null) ?? null);
  }
  return ok(local.update<Establishment>("establishments", id, patch));
}

export async function listEstablishmentsByUser(userId: string): Promise<Result<Establishment[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("establishments").select("*").eq("user_id", userId).order("created_at");
    if (error) return fail(error.message);
    return ok((data ?? []) as Establishment[]);
  }
  return ok(local.where<Establishment>("establishments", (e) => e.user_id === userId));
}

export async function listEstablishments(): Promise<Result<Establishment[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("establishments").select("*").order("created_at", { ascending: false });
    if (error) return fail(error.message);
    return ok((data ?? []) as Establishment[]);
  }
  return ok(local.list<Establishment>("establishments"));
}

export async function deleteEstablishment(id: string): Promise<Result<boolean>> {
  if (isSupabase) {
    const { error } = await supabase.from("establishments").delete().eq("id", id);
    if (error) return fail(error.message);
  } else {
    local.remove("establishments", id);
    for (const c of local.where<Category>("categories", (c) => c.establishment_id === id)) local.remove("categories", c.id);
    for (const p of local.where<Product>("products", (p) => p.establishment_id === id)) local.remove("products", p.id);
    for (const o of local.where<Order>("orders", (o) => o.establishment_id === id)) local.remove("orders", o.id);
    for (const c of local.where<Customer>("customers", (c) => c.establishment_id === id)) local.remove("customers", c.id);
  }
  return ok(true);
}

export async function slugAvailable(slug: string, ignoreId?: string): Promise<boolean> {
  const { data } = await getEstablishmentBySlug(slug);
  return !data || data.id === ignoreId;
}

// ─────────────────────────── CATEGORIES ───────────────────────────

export async function listCategories(establishmentId: string): Promise<Result<Category[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("categories").select("*").eq("establishment_id", establishmentId).order("order");
    if (error) return fail(error.message);
    return ok((data ?? []) as Category[]);
  }
  return ok(local.where<Category>("categories", (c) => c.establishment_id === establishmentId).sort((a, b) => a.order - b.order));
}

export async function createCategory(input: Omit<Category, "id">): Promise<Result<Category>> {
  const cat: Category = { ...input, id: uid() };
  if (isSupabase) {
    const { error } = await supabase.from("categories").insert(cat);
    if (error) return fail(error.message);
  } else {
    local.insert("categories", cat);
  }
  return ok(cat);
}

export async function updateCategory(id: string, patch: Partial<Category>): Promise<Result<Category | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("categories").update(patch).eq("id", id).select().maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Category | null) ?? null);
  }
  return ok(local.update<Category>("categories", id, patch));
}

export async function deleteCategory(id: string): Promise<Result<boolean>> {
  if (isSupabase) {
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return fail(error.message);
    await supabase.from("products").delete().eq("category_id", id);
  } else {
    local.remove("categories", id);
    for (const p of local.where<Product>("products", (p) => p.category_id === id)) local.remove("products", p.id);
  }
  return ok(true);
}

export async function reorderCategories(ids: string[]): Promise<Result<boolean>> {
  const updates = ids.map((id, i) => updateCategory(id, { order: i }));
  await Promise.all(updates);
  return ok(true);
}

// ─────────────────────────── PRODUCTS ───────────────────────────

export async function listProducts(establishmentId: string): Promise<Result<Product[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("products").select("*").eq("establishment_id", establishmentId).order("order");
    if (error) return fail(error.message);
    return ok((data ?? []) as Product[]);
  }
  return ok(local.where<Product>("products", (p) => p.establishment_id === establishmentId).sort((a, b) => a.order - b.order));
}

export async function createProduct(input: Omit<Product, "id" | "created_at">): Promise<Result<Product>> {
  const prod: Product = { ...input, id: uid(), created_at: nowIso() };
  if (isSupabase) {
    const { error } = await supabase.from("products").insert(prod);
    if (error) return fail(error.message);
  } else {
    local.insert("products", prod);
  }
  return ok(prod);
}

export async function updateProduct(id: string, patch: Partial<Product>): Promise<Result<Product | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("products").update(patch).eq("id", id).select().maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Product | null) ?? null);
  }
  return ok(local.update<Product>("products", id, patch));
}

export async function deleteProduct(id: string): Promise<Result<boolean>> {
  if (isSupabase) {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return fail(error.message);
  } else {
    local.remove("products", id);
  }
  return ok(true);
}

export async function reorderProducts(ids: string[]): Promise<Result<boolean>> {
  const updates = ids.map((id, i) => updateProduct(id, { order: i }));
  await Promise.all(updates);
  return ok(true);
}

export async function duplicateProduct(id: string): Promise<Result<Product | null>> {
  const { data } = await getProduct(id);
  if (!data) return fail("Produto não encontrado");
  const copy: Omit<Product, "id" | "created_at"> = {
    ...data,
    name: `${data.name} (cópia)`,
    order: (data.order ?? 0) + 1,
    variants: data.variants.map((v) => ({
      ...v,
      id: uid(),
      items: v.items.map((i) => ({ ...i, id: uid() })),
    })),
  };
  return createProduct(copy);
}

export async function getProduct(id: string): Promise<Result<Product | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Product | null) ?? null);
  }
  return ok(local.get<Product>("products", id));
}

// ─────────────────────────── COMBOS ───────────────────────────

export async function listCombos(establishmentId: string): Promise<Result<Combo[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("combos").select("*").eq("establishment_id", establishmentId).order("created_at");
    if (error) return fail(error.message);
    return ok((data ?? []) as Combo[]);
  }
  return ok(local.where<Combo>("combos", (c) => c.establishment_id === establishmentId));
}

export async function createCombo(input: Omit<Combo, "id" | "created_at">): Promise<Result<Combo>> {
  const combo: Combo = { ...input, id: uid(), created_at: nowIso() };
  if (isSupabase) {
    const { error } = await supabase.from("combos").insert(combo);
    if (error) return fail(error.message);
  } else {
    local.insert("combos", combo);
  }
  return ok(combo);
}

export async function updateCombo(id: string, patch: Partial<Combo>): Promise<Result<Combo | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("combos").update(patch).eq("id", id).select().maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Combo | null) ?? null);
  }
  return ok(local.update<Combo>("combos", id, patch));
}

export async function deleteCombo(id: string): Promise<Result<boolean>> {
  if (isSupabase) {
    const { error } = await supabase.from("combos").delete().eq("id", id);
    if (error) return fail(error.message);
  } else {
    local.remove("combos", id);
  }
  return ok(true);
}

// ─────────────────────────── ORDERS ───────────────────────────

export async function createOrder(input: Omit<Order, "id" | "created_at" | "updated_at" | "number">): Promise<Result<Order>> {
  const number = isSupabase ? await nextOrderNumberSupabase(input.establishment_id) : local.nextOrderNumber(input.establishment_id);
  const order: Order = { ...input, id: uid(), number, created_at: nowIso(), updated_at: nowIso() };
  if (isSupabase) {
    const { error } = await supabase.from("orders").insert(order);
    if (error) return fail(error.message);
  } else {
    local.insert("orders", order);
  }
  return ok(order);
}

async function nextOrderNumberSupabase(establishmentId: string): Promise<number> {
  const { data } = await supabase.from("orders").select("number").eq("establishment_id", establishmentId).order("number", { ascending: false }).limit(1);
  return ((data?.[0]?.number as number | undefined) ?? 0) + 1;
}

export async function listOrders(establishmentId: string): Promise<Result<Order[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("orders").select("*").eq("establishment_id", establishmentId).order("created_at", { ascending: false });
    if (error) return fail(error.message);
    return ok((data ?? []) as Order[]);
  }
  return ok(local.where<Order>("orders", (o) => o.establishment_id === establishmentId).sort((a, b) => b.created_at.localeCompare(a.created_at)));
}

export async function getOrder(id: string): Promise<Result<Order | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("orders").select("*").eq("id", id).maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Order | null) ?? null);
  }
  return ok(local.get<Order>("orders", id));
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Result<Order | null>> {
  const patch = { status, updated_at: nowIso() };
  if (isSupabase) {
    const { data, error } = await supabase.from("orders").update(patch).eq("id", id).select().maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Order | null) ?? null);
  }
  return ok(local.update<Order>("orders", id, patch));
}

// ─────────────────────────── CUSTOMERS ───────────────────────────

export async function upsertCustomer(c: Omit<Customer, "id" | "created_at" | "total_orders" | "total_spent" | "last_order_at">): Promise<Result<Customer>> {
  const key = (phone: string) => phone.replace(/\D/g, "");
  let existing: Customer | null = null;
  if (isSupabase) {
    const { data } = await supabase.from("customers").select("*").eq("establishment_id", c.establishment_id).eq("phone", c.phone).maybeSingle();
    existing = data as Customer | null;
  } else {
    existing = local.findOne<Customer>("customers", (x) => x.establishment_id === c.establishment_id && key(x.phone) === key(c.phone)) ?? null;
  }
  if (existing) {
    const patch: Partial<Customer> = { name: c.name, address: c.address };
    if (isSupabase) {
      const { data, error } = await supabase.from("customers").update(patch).eq("id", existing.id).select().single();
      if (error) return fail(error.message);
      return ok(data as Customer);
    }
    return ok(local.update<Customer>("customers", existing.id, patch) ?? existing);
  }
  const customer: Customer = { ...c, id: uid(), total_orders: 0, total_spent: 0, last_order_at: null, created_at: nowIso() };
  if (isSupabase) {
    const { error } = await supabase.from("customers").insert(customer);
    if (error) return fail(error.message);
  } else {
    local.insert("customers", customer);
  }
  return ok(customer);
}

export async function addOrderToCustomer(customerId: string, total: number): Promise<Result<Customer | null>> {
  const { data: current } = await getCustomer(customerId);
  const patch = {
    total_orders: (current?.total_orders ?? 0) + 1,
    total_spent: (current?.total_spent ?? 0) + total,
    last_order_at: nowIso(),
  };
  if (isSupabase) {
    const { data, error } = await supabase.from("customers").update(patch).eq("id", customerId).select().maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Customer | null) ?? null);
  }
  return ok(local.update<Customer>("customers", customerId, patch));
}

export async function getCustomer(id: string): Promise<Result<Customer | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("customers").select("*").eq("id", id).maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Customer | null) ?? null);
  }
  return ok(local.get<Customer>("customers", id));
}

export async function listCustomers(establishmentId: string): Promise<Result<Customer[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("customers").select("*").eq("establishment_id", establishmentId).order("total_spent", { ascending: false });
    if (error) return fail(error.message);
    return ok((data ?? []) as Customer[]);
  }
  return ok(local.where<Customer>("customers", (c) => c.establishment_id === establishmentId).sort((a, b) => b.total_spent - a.total_spent));
}

// ─────────────────────────── COUPONS ───────────────────────────

export async function listCoupons(establishmentId: string): Promise<Result<Coupon[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("coupons").select("*").eq("establishment_id", establishmentId).order("created_at");
    if (error) return fail(error.message);
    return ok((data ?? []) as Coupon[]);
  }
  return ok(local.where<Coupon>("coupons", (c) => c.establishment_id === establishmentId));
}

export async function createCoupon(input: Omit<Coupon, "id" | "used_count" | "created_at">): Promise<Result<Coupon>> {
  const coupon: Coupon = { ...input, id: uid(), used_count: 0, created_at: nowIso() };
  if (isSupabase) {
    const { error } = await supabase.from("coupons").insert(coupon);
    if (error) return fail(error.message);
  } else {
    local.insert("coupons", coupon);
  }
  return ok(coupon);
}

export async function updateCoupon(id: string, patch: Partial<Coupon>): Promise<Result<Coupon | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("coupons").update(patch).eq("id", id).select().maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Coupon | null) ?? null);
  }
  return ok(local.update<Coupon>("coupons", id, patch));
}

export async function deleteCoupon(id: string): Promise<Result<boolean>> {
  if (isSupabase) {
    const { error } = await supabase.from("coupons").delete().eq("id", id);
    if (error) return fail(error.message);
  } else {
    local.remove("coupons", id);
  }
  return ok(true);
}

export async function getCouponByCode(establishmentId: string, code: string): Promise<Result<Coupon | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("coupons").select("*").eq("establishment_id", establishmentId).eq("code", code.toUpperCase()).maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Coupon | null) ?? null);
  }
  return ok(local.findOne<Coupon>("coupons", (c) => c.establishment_id === establishmentId && c.code === code.toUpperCase()) ?? null);
}

export async function incrementCouponUse(id: string): Promise<Result<Coupon | null>> {
  const { data } = await (isSupabase ? getCouponBySupabase(id) : Promise.resolve({ data: local.get<Coupon>("coupons", id), error: null }));
  if (!data) return fail("Cupom não encontrado");
  return updateCoupon(id, { used_count: data.used_count + 1 });
}

async function getCouponBySupabase(id: string) {
  const { data, error } = await supabase.from("coupons").select("*").eq("id", id).maybeSingle();
  return { data: data as Coupon | null, error };
}

// ─────────────────────────── THEMES ───────────────────────────

export async function getTheme(establishmentId: string): Promise<Result<Theme | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("themes").select("*").eq("establishment_id", establishmentId).maybeSingle();
    if (error) return fail(error.message);
    return ok((data as Theme | null) ?? null);
  }
  return ok(local.findOne<Theme>("themes", (t) => t.establishment_id === establishmentId) ?? null);
}

export async function saveTheme(theme: Theme): Promise<Result<Theme>> {
  if (isSupabase) {
    const { error } = await supabase.from("themes").upsert(theme);
    if (error) return fail(error.message);
  } else {
    local.insert("themes", theme);
  }
  return ok(theme);
}

// ─────────────────────────── NOTIFICATIONS ───────────────────────────

export async function createNotification(input: Omit<Notification, "id" | "created_at" | "read">): Promise<Result<Notification>> {
  const n: Notification = { ...input, id: uid(), read: false, created_at: nowIso() };
  if (isSupabase) {
    const { error } = await supabase.from("notifications").insert(n);
    if (error) return fail(error.message);
  } else {
    local.insert("notifications", n);
  }
  return ok(n);
}

export async function listNotifications(userId: string): Promise<Result<Notification[]>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(50);
    if (error) return fail(error.message);
    return ok((data ?? []) as Notification[]);
  }
  return ok(local.where<Notification>("notifications", (n) => n.user_id === userId).sort((a, b) => b.created_at.localeCompare(a.created_at)));
}

// ─────────────────────────── SETTINGS ───────────────────────────

export async function getPlatformSettings(): Promise<Result<PlatformSettings | null>> {
  if (isSupabase) {
    const { data, error } = await supabase.from("platform_settings").select("*").maybeSingle();
    if (error) return fail(error.message);
    return ok((data as PlatformSettings | null) ?? null);
  }
  return ok(local.findOne<PlatformSettings>("platform_settings", () => true) ?? null);
}

export async function savePlatformSettings(s: PlatformSettings): Promise<Result<PlatformSettings>> {
  if (isSupabase) {
    const { error } = await supabase.from("platform_settings").upsert(s);
    if (error) return fail(error.message);
  } else {
    local.insert("platform_settings", s);
  }
  return ok(s);
}

// ─────────────────────────── STATS ───────────────────────────

export async function countOrders(establishmentId?: string): Promise<number> {
  if (isSupabase) {
    let q = supabase.from("orders").select("*", { count: "exact", head: true });
    if (establishmentId) q = q.eq("establishment_id", establishmentId);
    const { count } = await q;
    return count ?? 0;
  }
  return establishmentId
    ? local.where<Order>("orders", (o) => o.establishment_id === establishmentId).length
    : local.count("orders");
}

export async function revenueOf(establishmentId: string, since?: Date): Promise<number> {
  const { data } = await listOrders(establishmentId);
  return (data ?? [])
    .filter((o) => o.status !== "canceled" && (!since || new Date(o.created_at) >= since))
    .reduce((sum, o) => sum + o.total, 0);
}