import type { BusinessHour, Category, Coupon, Establishment, Plan, Product, Theme } from "@/lib/types";
import { nowIso, uid } from "@/lib/format";
import * as local from "@/lib/data/local";
import { isSupabase } from "@/lib/data";
import { supabase } from "@/lib/data/supabase";

const FREE_PLAN: Plan = {
  id: "plan_free",
  name: "Grátis",
  slug: "gratis",
  price: 0,
  description: "Para começar hoje mesmo",
  features: ["Cardápio digital", "Até 15 produtos", "Link personalizado", "QR Code", "Pedidos pelo WhatsApp"],
  limits: { products: 15, categories: 10, orders: true, coupons: false, reports: false, customization: false },
  active: true,
};

const PRO_PLAN: Plan = {
  id: "plan_pro",
  name: "Pro",
  slug: "pro",
  price: 39.9,
  description: "Para negócios que querem crescer",
  features: ["Produtos ilimitados", "Personalização completa", "Painel de pedidos", "Cupons de desconto", "Relatórios", "Integração WhatsApp"],
  limits: { products: 9999, categories: 50, orders: true, coupons: true, reports: true, customization: true },
  active: true,
};

const PREMIUM_PLAN: Plan = {
  id: "plan_premium",
  name: "Premium",
  slug: "premium",
  price: 79.9,
  description: "Tudo para dominar o delivery",
  features: ["Todos os recursos do Pro", "Relatórios completos", "Multi-usuários", "Recursos exclusivos", "Suporte prioritário", "Sem taxas por pedido"],
  limits: { products: 99999, categories: 200, orders: true, coupons: true, reports: true, customization: true },
  active: true,
};

export function defaultTheme(establishmentId: string): Theme {
  return {
    id: uid(),
    establishment_id: establishmentId,
    template: "moderno",
    primary: "#f97316",
    secondary: "#0ea5e9",
    button: "#f97316",
    text: "#0f172a",
    background: "#ffffff",
    font: "Inter",
    cardStyle: "row",
    imageSize: "md",
    darkMode: false,
  };
}

function defaultHours(): BusinessHour[] {
  return [0, 1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    open: "18:00",
    close: "23:00",
    closed: day === 0,
  }));
}

export function demoEstablishment(): Omit<Establishment, "id" | "created_at"> {
  return {
    user_id: "demo-user",
    name: "Pizzaria Demo",
    slug: "demo",
    type: "pizzaria",
    logo: null,
    cover: null,
    description: "A melhor pizza artesanal da cidade",
    tagline: "Massas frescas, forno à lenha e muito sabor 🍕",
    whatsapp: "5511999999999",
    phone: "(11) 99999-9999",
    address: { street: "Rua das Pizzas", number: "100", neighborhood: "Centro", city: "São Paulo", complement: "", reference: "Próximo à praça" },
    serviceModes: ["delivery", "pickup", "dine_in"],
    delivery: { fixedFee: 6, freeAbove: 50, minOrder: 20, estimatedTime: "40-60 min", zones: [] },
    hours: defaultHours(),
    temporarilyClosed: false,
    status: "active",
  };
}

const demoCategories: { name: string; emoji: string }[] = [
  { name: "Pizzas", emoji: "🍕" },
  { name: "Hambúrgueres", emoji: "🍔" },
  { name: "Porções", emoji: "🍟" },
  { name: "Bebidas", emoji: "🥤" },
  { name: "Sobremesas", emoji: "🍰" },
];

const demoProducts: Omit<Product, "id" | "created_at">[] = [
  {
    establishment_id: "demo",
    category_id: "demo-cat-pizzas",
    name: "Pizza Calabresa",
    description: "Molho de tomate, calabresa fatiada, cebola e orégano",
    price: 49.9,
    promo_price: null,
    image: null,
    active: true,
    featured: true,
    tags: ["mais pedida"],
    order: 0,
    variants: [
      {
        id: uid(),
        name: "Tamanho",
        min: 1,
        max: 1,
        items: [
          { id: uid(), name: "Pequena (6 fatias)", price: 0 },
          { id: uid(), name: "Média (8 fatias)", price: 8 },
          { id: uid(), name: "Grande (10 fatias)", price: 16 },
        ],
      },
      {
        id: uid(),
        name: "Escolha o sabor",
        min: 1,
        max: 2,
        items: [
          { id: uid(), name: "Calabresa", price: 0 },
          { id: uid(), name: "Frango com Catupiry", price: 4 },
          { id: uid(), name: "Portuguesa", price: 4 },
          { id: uid(), name: "4 Queijos", price: 6 },
        ],
      },
      {
        id: uid(),
        name: "Borda recheada",
        min: 0,
        max: 1,
        items: [
          { id: uid(), name: "Catupiry", price: 8 },
          { id: uid(), name: "Cheddar", price: 8 },
          { id: uid(), name: "Chocolate", price: 10 },
        ],
      },
    ],
  },
  {
    establishment_id: "demo",
    category_id: "demo-cat-pizzas",
    name: "Pizza Frango com Catupiry",
    description: "Frango desfiado, catupiry original e orégano",
    price: 52.9,
    promo_price: 45.9,
    image: null,
    active: true,
    featured: false,
    tags: [],
    order: 1,
    variants: [],
  },
  {
    establishment_id: "demo",
    category_id: "demo-cat-hamburgueres",
    name: "X-Bacon",
    description: "Hambúrguer artesanal com bacon, queijo e molho especial",
    price: 29.9,
    promo_price: null,
    image: null,
    active: true,
    featured: true,
    tags: ["destaque"],
    order: 0,
    variants: [],
  },
  {
    establishment_id: "demo",
    category_id: "demo-cat-porcoes",
    name: "Batata Especial",
    description: "Batata frita com cheddar e bacon",
    price: 24.9,
    promo_price: null,
    image: null,
    active: true,
    featured: false,
    tags: [],
    order: 0,
    variants: [],
  },
  {
    establishment_id: "demo",
    category_id: "demo-cat-bebidas",
    name: "Coca-Cola Lata",
    description: "350ml gelada",
    price: 7,
    promo_price: null,
    image: null,
    active: true,
    featured: false,
    tags: [],
    order: 0,
    variants: [],
  },
  {
    establishment_id: "demo",
    category_id: "demo-cat-sobremesas",
    name: "Açaí 500ml",
    description: "Açaí batido com banana e granola",
    price: 18.9,
    promo_price: null,
    image: null,
    active: true,
    featured: false,
    tags: [],
    order: 0,
    variants: [
      {
        id: uid(),
        name: "Adicionais",
        min: 0,
        max: 3,
        items: [
          { id: uid(), name: "Granola extra", price: 2 },
          { id: uid(), name: "Leite condensado", price: 3 },
          { id: uid(), name: "Morango", price: 4 },
        ],
      },
    ],
  },
];

const demoCoupons: Omit<Coupon, "id" | "used_count" | "created_at">[] = [
  {
    establishment_id: "demo",
    code: "BEMVINDO10",
    type: "percent",
    value: 10,
    min_order: 30,
    starts_at: null,
    expires_at: null,
    max_uses: 100,
    active: true,
  },
  {
    establishment_id: "demo",
    code: "FRETEGRATIS",
    type: "free_delivery",
    value: 0,
    min_order: 40,
    starts_at: null,
    expires_at: null,
    max_uses: 50,
    active: true,
  },
];

export async function seedDatabase(): Promise<void> {
  for (const plan of [FREE_PLAN, PRO_PLAN, PREMIUM_PLAN]) {
    if (isSupabase) {
      const { error } = await supabase.from("plans").upsert(plan);
      if (error) throw new Error(error.message);
    } else {
      local.insert<Plan>("plans", plan);
    }
  }

  if (isSupabase) {
    const { data: existing } = await supabase.from("establishments").select("id").eq("slug", "demo").maybeSingle();
    if (existing) return;
  } else {
    if (local.get<Establishment>("establishments", "demo")) return;
  }

  const est = demoEstablishment();
  const estRow: Establishment = { ...est, id: "demo", created_at: nowIso() };
  if (isSupabase) {
    const { error } = await supabase.from("establishments").insert(estRow);
    if (error) throw new Error(error.message);
    for (const [i, c] of demoCategories.entries()) {
      const cat = { id: `demo-cat-${c.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`, establishment_id: "demo", name: c.name, emoji: c.emoji, order: i };
      const { error: ce } = await supabase.from("categories").insert(cat);
      if (ce) throw new Error(ce.message);
    }
    for (const p of demoProducts) {
      const { error: pe } = await supabase.from("products").insert(p);
      if (pe) throw new Error(pe.message);
    }
    for (const cp of demoCoupons) {
      const { error: cpe } = await supabase.from("coupons").insert(cp);
      if (cpe) throw new Error(cpe.message);
    }
    const { error: te } = await supabase.from("themes").insert(defaultTheme("demo"));
    if (te) throw new Error(te.message);
  } else {
    local.insert("establishments", estRow);
    demoCategories.forEach((c, i) => {
      local.insert("categories", { id: `demo-cat-${c.name.toLowerCase().replace(/[^a-z0-9]/g, "")}`, establishment_id: "demo", name: c.name, emoji: c.emoji, order: i });
    });
    demoProducts.forEach((p) => local.insert("products", p));
    demoCoupons.forEach((c) => local.insert("coupons", { ...c, id: uid(), used_count: 0, created_at: nowIso() }));
    local.insert("themes", defaultTheme("demo"));
  }
}