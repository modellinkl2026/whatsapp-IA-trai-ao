import { createFileRoute, useParams } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  MapPin,
  Clock,
  Loader2,
  X,
  Check,
  MessageCircle,
  Store,
  Bike,
  UtensilsCrossed,
  Tag,
} from "lucide-react";
import { usePublicMenu } from "@/lib/hooks";
import { CartProvider, useCart, lineToOrderItem } from "@/lib/cart-context";
import { formatBRL, formatPhoneBR, onlyDigits } from "@/lib/format";
import { orderWhatsappMessage, whatsappUrl } from "@/lib/whatsapp";
import type { Combo, Order, OrderItem, PaymentMethod, Product, ServiceMode, Theme, VariantGroup } from "@/lib/types";

export const Route = createFileRoute("/$slug")({
  head: () => ({
    meta: [
      { title: "Cardápio Digital" },
      { name: "description", content: "Monte seu pedido online e receba em casa. Cardápio digital." },
      { name: "robots", content: "index, follow" },
    ],
  }),
  component: PublicMenuPage,
});

function PublicMenuPage() {
  const { slug } = useParams({ from: "/$slug" });

  return (
    <CartProvider slug={slug}>
      <PublicMenu />
    </CartProvider>
  );
}

function PublicMenu() {
  const { slug } = useParams({ from: "/$slug" });
  const { data, isLoading, isError } = usePublicMenu(slug);

  const [selected, setSelected] = useState<{ type: "product" | "combo"; ref: Product | Combo } | null>(null);

  useEffect(() => {
    if (data) document.title = `${data.establishment.name} — Peça online`;
  }, [data]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: "#f8fafc" }}>
        <div className="text-center">
          <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
          <p className="mt-3 text-sm font-semibold text-slate-500">Carregando cardápio…</p>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-6 text-center">
        <span className="text-5xl">🔍</span>
        <h1 className="text-lg font-extrabold text-slate-900">Cardápio não encontrado</h1>
        <p className="text-sm text-slate-500">O link pode estar incorreto ou o estabelecimento não existe mais.</p>
      </div>
    );
  }

  const { establishment: est, categories, combos, theme } = data;

  return (
    <div
      style={{
        background: theme.darkMode ? "#0b1220" : theme.background,
        color: theme.darkMode ? "#f1f5f9" : theme.text,
        fontFamily: theme.font,
      }}
    >
      <Header est={est} theme={theme} />
      <main className="mx-auto max-w-2xl px-4 pb-36 pt-2">
        {est.temporarilyClosed && (
          <div className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-600">
            😴 Estamos fechados no momento — volte mais tarde!
          </div>
        )}
        {combos.length > 0 && <CombosSection combos={combos} theme={theme} onOpen={(c) => setSelected({ type: "combo", ref: c })} />}
        {categories
          .filter((c) => c.products.length > 0)
          .map((cat) => (
            <CategorySection
              key={cat.id}
              id={cat.id}
              emoji={cat.emoji}
              name={cat.name}
              products={cat.products}
              theme={theme}
              onOpen={(p) => setSelected({ type: "product", ref: p })}
            />
          ))}
        {categories.every((c) => c.products.length === 0) && combos.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
            Nenhum produto publicado ainda. 😕
          </div>
        )}
      </main>
      <CartBar est={est} theme={theme} />
      {selected && <ItemModal item={selected} est={est} theme={theme} onClose={() => setSelected(null)} />}
      <CartSheet est={est} theme={theme} />
    </div>
  );
}

function Header({ est, theme }: { est: NonNullable<ReturnType<typeof usePublicMenu>["data"]>["establishment"]; theme: Theme }) {
  const isOpen = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const h = est.hours.find((x) => x.day === day);
    if (!h || h.closed) return false;
    const [oh, om] = h.open.split(":").map(Number);
    const [ch, cm] = h.close.split(":").map(Number);
    const mins = now.getHours() * 60 + now.getMinutes();
    return mins >= oh * 60 + om && mins <= ch * 60 + cm;
  }, [est.hours]);

  const modes: { mode: ServiceMode; icon: typeof Bike }[] = [];
  if (est.serviceModes.includes("delivery")) modes.push({ mode: "delivery", icon: Bike });
  if (est.serviceModes.includes("pickup")) modes.push({ mode: "pickup", icon: Store });
  if (est.serviceModes.includes("dine_in")) modes.push({ mode: "dine_in", icon: UtensilsCrossed });

  return (
    <header
      className="relative overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}
    >
      {est.cover && (
        <img src={est.cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      )}
      <div className="relative mx-auto flex max-w-2xl flex-col items-center px-4 pb-8 pt-10 text-center text-white">
        {est.logo ? (
          <img src={est.logo} alt={est.name} className="h-20 w-20 rounded-full border-4 border-white/70 object-cover shadow-lg" />
        ) : (
          <span className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/70 bg-white/20 text-3xl shadow-lg">
            {est.type === "pizzaria" ? "🍕" : est.type === "hamburgueria" || est.type === "lanchonete" ? "🍔" : "🍽️"}
          </span>
        )}
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight drop-shadow">{est.name}</h1>
        {est.tagline && <p className="mt-1 text-sm text-white/85">{est.tagline}</p>}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
          <span className={`rounded-full px-3 py-1.5 ${isOpen ? "bg-white/20" : "bg-black/30"}`}>
            {est.temporarilyClosed ? "🔒 Fechado" : isOpen ? "🟢 Aberto agora" : "🔴 Fechado agora"}
          </span>
          {est.address && (
            <span className="rounded-full bg-white/20 px-3 py-1.5">
              <MapPin className="mr-1 inline h-3 w-3" />
              {[est.address.neighborhood, est.address.city].filter(Boolean).join(" · ")}
            </span>
          )}
          {est.delivery.estimatedTime && (
            <span className="rounded-full bg-white/20 px-3 py-1.5">
              <Clock className="mr-1 inline h-3 w-3" /> {est.delivery.estimatedTime}
            </span>
          )}
        </div>
        {modes.length > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {modes.map(({ mode, icon: Icon }) => (
              <span key={mode} className="flex items-center gap-1 rounded-full bg-black/25 px-3 py-1.5 text-[11px] font-bold">
                <Icon className="h-3 w-3" /> {mode === "delivery" ? "Entrega" : mode === "pickup" ? "Retirada" : "No local"}
              </span>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}

function CategorySection({
  id,
  emoji,
  name,
  products,
  theme,
  onOpen,
}: {
  id: string;
  emoji: string;
  name: string;
  products: Product[];
  theme: Theme;
  onOpen: (p: Product) => void;
}) {
  return (
    <section id={id} className="mb-7 scroll-mt-16">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold tracking-tight">
        <span>{emoji}</span> {name}
      </h2>
      <div className={`grid gap-3 ${theme.cardStyle === "grid" ? "grid-cols-2" : "grid-cols-1"}`}>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} theme={theme} onOpen={() => onOpen(p)} />
        ))}
      </div>
    </section>
  );
}

function ProductCard({ product, theme, onOpen }: { product: Product; theme: Theme; onOpen: () => void }) {
  const price = product.promo_price ?? product.price;
  const showImage = Boolean(product.image);
  const size =
    theme.imageSize === "sm" ? "h-16 w-16" : theme.imageSize === "lg" ? "h-28 w-28" : "h-22 w-22";

  return (
    <button
      onClick={onOpen}
      className="group flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition hover:shadow-md"
      style={{
        background: theme.darkMode ? "#1e293b" : "#ffffff",
        borderColor: theme.darkMode ? "#334155" : "#e2e8f0",
        color: theme.darkMode ? "#f1f5f9" : theme.text,
      }}
    >
      {showImage ? (
        <img src={product.image ?? ""} alt={product.name} className={`${size} shrink-0 rounded-xl object-cover`} />
      ) : (
        <span
          className={`${size} flex shrink-0 items-center justify-center rounded-xl text-2xl`}
          style={{ background: `${theme.primary}1a`, color: theme.primary }}
        >
          {product.promo_price ? "🔥" : "🍽️"}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{product.name}</p>
        {product.description && (
          <p className="mt-0.5 line-clamp-2 text-xs opacity-70">{product.description}</p>
        )}
        <div className="mt-1.5 flex items-center gap-2">
          {product.promo_price != null ? (
            <>
              <span className="text-sm font-extrabold" style={{ color: theme.primary }}>
                {formatBRL(product.promo_price)}
              </span>
              <span className="text-xs text-slate-400 line-through">{formatBRL(product.price)}</span>
            </>
          ) : (
            <span className="text-sm font-extrabold" style={{ color: theme.primary }}>
              {formatBRL(product.price)}
            </span>
          )}
        </div>
      </div>
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow transition group-hover:scale-110"
        style={{ background: theme.button }}
      >
        <Plus className="h-4 w-4" />
      </span>
    </button>
  );
}

function CombosSection({ combos, theme, onOpen }: { combos: Combo[]; theme: Theme; onOpen: (c: Combo) => void }) {
  return (
    <section className="mb-7">
      <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold tracking-tight">
        <span>💰</span> Combos & Promoções
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {combos.map((c) => (
          <button
            key={c.id}
            onClick={() => onOpen(c)}
            className="flex items-center gap-3 rounded-2xl border p-3 text-left transition hover:shadow-md"
            style={{
              background: `linear-gradient(135deg, ${theme.primary}14, ${theme.secondary}14)`,
              borderColor: theme.darkMode ? "#334155" : "#e2e8f0",
              color: theme.darkMode ? "#f1f5f9" : theme.text,
            }}
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-2xl" style={{ background: `${theme.primary}22` }}>
              🎁
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{c.name}</p>
              {c.description && <p className="mt-0.5 line-clamp-2 text-xs opacity-70">{c.description}</p>}
              <p className="mt-1 text-sm font-extrabold" style={{ color: theme.primary }}>
                {c.promo_price != null ? (
                  <>
                    {formatBRL(c.promo_price)}{" "}
                    <span className="text-xs text-slate-400 line-through">{formatBRL(c.price)}</span>
                  </>
                ) : (
                  formatBRL(c.price)
                )}
              </p>
            </div>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white" style={{ background: theme.button }}>
              <Plus className="h-4 w-4" />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

// ── Modal do produto/combo ──

function ItemModal({
  item,
  est,
  theme,
  onClose,
}: {
  item: { type: "product" | "combo"; ref: Product | Combo };
  est: NonNullable<ReturnType<typeof usePublicMenu>["data"]>["establishment"];
  theme: Theme;
  onClose: () => void;
}) {
  const { add } = useCart();
  const product = item.type === "product" ? (item.ref as Product) : null;
  const combo = item.type === "combo" ? (item.ref as Combo) : null;

  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [notes, setNotes] = useState("");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const unitPrice = product
    ? (product.promo_price ?? product.price)
    : combo
      ? (combo.promo_price ?? combo.price)
      : 0;

  const optionsTotal = useMemo(() => {
    let total = 0;
    for (const group of product?.variants ?? []) {
      for (const optId of selected[group.id] ?? []) {
        const opt = group.items.find((i) => i.id === optId);
        if (opt) total += opt.price;
      }
    }
    return total;
  }, [selected, product]);

  const total = (unitPrice + optionsTotal) * qty;

  const toggle = (groupId: string, optId: string) => {
    setError(null);
    setSelected((prev) => {
      const group = product?.variants.find((v) => v.id === groupId);
      if (!group) return prev;
      const current = prev[groupId] ?? [];
      if (current.includes(optId)) return { ...prev, [groupId]: current.filter((x) => x !== optId) };
      if (group.max > 0 && current.length >= group.max) {
        setError(`Selecione no máximo ${group.max} opção(ns) de "${group.name}"`);
        return prev;
      }
      return { ...prev, [groupId]: [...current, optId] };
    });
  };

  const addToCart = () => {
    if (product) {
      for (const group of product.variants) {
        const count = (selected[group.id] ?? []).length;
        if (count < group.min) {
          setError(`Selecione pelo menos ${group.min} opção(ns) de "${group.name}"`);
          return;
        }
      }
      const options = (product.variants ?? []).flatMap((group) =>
        (selected[group.id] ?? []).map((optId) => {
          const opt = group.items.find((i) => i.id === optId)!;
          return { variantName: group.name, itemName: opt.name, price: opt.price };
        }),
      );
      add({ type: "product", ref_id: product.id, name: product.name, quantity: qty, unit_price: unitPrice, options, notes });
    } else if (combo) {
      add({ type: "combo", ref_id: combo.id, name: combo.name, quantity: qty, unit_price: unitPrice, options: [], notes });
    }
    toast.success("Adicionado ao carrinho 🛒");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl p-5 shadow-2xl sm:rounded-3xl"
        style={{ background: theme.darkMode ? "#0f172a" : "#ffffff", color: theme.darkMode ? "#f1f5f9" : theme.text }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-start justify-between">
          <div>
            <h3 className="text-lg font-extrabold">{product?.name ?? combo?.name}</h3>
            {(product?.description || combo?.description) && (
              <p className="mt-1 text-sm opacity-70">{product?.description ?? combo?.description}</p>
            )}
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-black/10 dark:hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        {(product?.variants ?? []).map((group) => (
          <VariantGroupBlock
            key={group.id}
            group={group}
            selected={selected[group.id] ?? []}
            onToggle={(optId) => toggle(group.id, optId)}
            theme={theme}
          />
        ))}

        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-bold">Observações</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Ex: sem cebola, ponto da carne…"
            className="w-full resize-none rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-slate-500"
          />
        </div>

        {error && <p className="mt-3 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm font-bold text-red-500">{error}</p>}

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-full border border-slate-300 px-2 py-1.5">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="rounded-full p-1.5 hover:bg-black/5 dark:hover:bg-white/10">
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-extrabold">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(99, q + 1))} className="rounded-full p-1.5 hover:bg-black/5 dark:hover:bg-white/10">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={addToCart}
            className="flex flex-1 items-center justify-between rounded-full px-5 py-3 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
            style={{ background: theme.button }}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Adicionar · {formatBRL(total)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function VariantGroupBlock({
  group,
  selected,
  onToggle,
  theme,
}: {
  group: VariantGroup;
  selected: string[];
  onToggle: (optId: string) => void;
  theme: Theme;
}) {
  return (
    <div className="mt-4">
      <p className="mb-1 text-sm font-bold">
        {group.name}{" "}
        <span className="font-medium opacity-60">
          {group.min === 0 ? "(opcional)" : group.min === group.max ? `(escolha ${group.min})` : `(min ${group.min}, máx ${group.max})`}
        </span>
      </p>
      <div className="space-y-2">
        {group.items.map((opt) => {
          const active = selected.includes(opt.id);
          return (
            <button
              key={opt.id}
              onClick={() => onToggle(opt.id)}
              className="flex w-full items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition"
              style={{
                borderColor: active ? theme.primary : theme.darkMode ? "#334155" : "#e2e8f0",
                background: active ? `${theme.primary}14` : "transparent",
              }}
            >
              <span>{opt.name}</span>
              <span className="flex items-center gap-2">
                {opt.price > 0 && <span className="opacity-70">+ {formatBRL(opt.price)}</span>}
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full border text-[10px] text-white"
                  style={{ borderColor: active ? theme.primary : "#cbd5e1", background: active ? theme.primary : "transparent" }}
                >
                  {active && <Check className="h-3 w-3" />}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Barra do carrinho ──

function CartBar({ est, theme }: { est: NonNullable<ReturnType<typeof usePublicMenu>["data"]>["establishment"]; theme: Theme }) {
  const { count, subtotal, setOpen } = useCart();
  if (count === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-4">
      <button
        onClick={() => setOpen(true)}
        className="mx-auto flex w-full max-w-md items-center justify-between rounded-full px-5 py-4 text-sm font-extrabold text-white shadow-2xl transition hover:brightness-110"
        style={{ background: theme.button }}
      >
        <span className="flex items-center gap-2">
          <span className="relative">
            <ShoppingBag className="h-5 w-5" />
            <span className="absolute -right-2 -top-2 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-black/40 text-[10px]">
              {count}
            </span>
          </span>
          Ver carrinho
        </span>
        <span>{formatBRL(subtotal)}</span>
      </button>
    </div>
  );
}

// ── Carrinho + checkout ──

function CartSheet({ est, theme }: { est: NonNullable<ReturnType<typeof usePublicMenu>["data"]>["establishment"]; theme: Theme }) {
  const { lines, count, subtotal, isOpen, setOpen, remove, setQuantity, clear } = useCart();

  const [step, setStep] = useState<"cart" | "form" | "done">("cart");
  const [order, setOrder] = useState<Order | null>(null);
  const [sending, setSending] = useState(false);

  // formulário
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<ServiceMode>(est.serviceModes.includes("delivery") ? "delivery" : est.serviceModes[0] ?? "delivery");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [complement, setComplement] = useState("");
  const [neighborhood, setNeighborhood] = useState(est.delivery.zones[0]?.name ?? "");
  const [neighborhoodManual, setNeighborhoodManual] = useState("");
  const [city, setCity] = useState(est.address?.city ?? "");
  const [reference, setReference] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("money");
  const [changeFor, setChangeFor] = useState("");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState<{ code: string; type: string; value: number; discount: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setStep("cart");
      return;
    }
    setNeighborhood((prev) => prev || est.delivery.zones[0]?.name || "");
  }, [isOpen, est.delivery.zones]);

  const zoneFee = useMemo(() => {
    if (mode !== "delivery") return 0;
    const zone = est.delivery.zones.find((z) => z.name === neighborhood);
    if (zone) return zone.fee;
    return est.delivery.fixedFee ?? 0;
  }, [mode, neighborhood, est.delivery]);

  const deliveryFee = useMemo(() => {
    if (mode !== "delivery") return 0;
    let fee = zoneFee;
    if (couponApplied?.type === "free_delivery") fee = 0;
    else if (est.delivery.freeAbove != null && subtotal >= est.delivery.freeAbove) fee = 0;
    return fee;
  }, [mode, zoneFee, couponApplied, subtotal, est.delivery.freeAbove]);

  const discount = couponApplied?.discount ?? 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setCheckingCoupon(true);
    setCouponError(null);
    try {
      const res = await fetch(`/api/public/${est.slug}/coupon?code=${encodeURIComponent(code)}&subtotal=${subtotal}`);
      const payload = (await res.json()) as { ok?: boolean; data?: { code: string; type: string; value: number; discount: number }; error?: string };
      if (!res.ok || !payload.ok || !payload.data) {
        setCouponApplied(null);
        setCouponError(payload.error ?? "Cupom inválido");
        return;
      }
      setCouponApplied(payload.data);
      toast.success(`Cupom aplicado! Desconto de ${formatBRL(payload.data.discount)}`);
    } catch {
      setCouponError("Falha ao validar cupom");
    } finally {
      setCheckingCoupon(false);
    }
  };

  const validate = (): string | null => {
    if (!name.trim()) return "Informe seu nome";
    if (onlyDigits(phone).length < 10) return "Informe um telefone válido";
    if (mode === "delivery") {
      if (!street.trim()) return "Informe a rua";
      if (!number.trim()) return "Informe o número";
      if (!neighborhood && !neighborhoodManual.trim()) return "Informe o bairro";
      if (!city.trim()) return "Informe a cidade";
    }
    if (est.delivery.minOrder != null && subtotal < est.delivery.minOrder) {
      return `Pedido mínimo: ${formatBRL(est.delivery.minOrder)}`;
    }
    if (est.temporarilyClosed) return "Estamos fechados no momento";
    return null;
  };

  const submit = async () => {
    const err = validate();
    if (err) return toast.error(err);
    setSending(true);
    try {
      const address =
        mode === "delivery"
          ? {
              street: street.trim(),
              number: number.trim(),
              complement: complement.trim(),
              neighborhood: (neighborhood || neighborhoodManual).trim(),
              city: city.trim(),
              reference: reference.trim(),
            }
          : undefined;
      const order = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          establishmentId: est.id,
          customer: { name: name.trim(), phone: onlyDigits(phone), address },
          deliveryMode: mode,
          paymentMethod: payment,
          changeFor: payment === "money" ? changeFor : "",
          notes: notes.trim(),
          items: lines.map(lineToOrderItem),
          subtotal,
          deliveryFee,
          couponCode: couponApplied?.code,
        }),
      }).then(async (res) => {
        const payload = (await res.json()) as { ok?: boolean; data?: Order; error?: string };
        if (!res.ok || !payload.ok || !payload.data) throw new Error(payload.error ?? "Falha ao enviar pedido");
        return payload.data;
      });
      setOrder(order);
      setStep("done");
      clear();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao enviar pedido");
    } finally {
      setSending(false);
    }
  };

  const waLink = order ? whatsappUrl(est.whatsapp, orderWhatsappMessage(est.name, order, notes)) : "";

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? "" : "pointer-events-none"}`}>
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity ${isOpen ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <div
        className={`absolute inset-x-0 bottom-0 mx-auto max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl p-5 shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ background: theme.darkMode ? "#0f172a" : "#ffffff", color: theme.darkMode ? "#f1f5f9" : theme.text }}
      >
        {step === "done" && order ? (
          <div className="py-8 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15 text-green-500">
              <Check className="h-8 w-8" />
            </span>
            <h3 className="mt-4 text-xl font-extrabold">Pedido recebido!</h3>
            <p className="mt-1 text-sm opacity-70">
              Pedido <b>#{order.number}</b> de {formatBRL(order.total)}. Agora é só confirmar no WhatsApp:
            </p>
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-extrabold text-white shadow-lg"
              style={{ background: "#22c55e" }}
            >
              <MessageCircle className="h-4 w-4" /> Enviar pedido pelo WhatsApp
            </a>
            <button
              onClick={() => {
                setStep("cart");
                setOpen(false);
              }}
              className="mt-3 w-full rounded-full border border-slate-300 px-5 py-3 text-sm font-bold opacity-80"
            >
              Fechar
            </button>
          </div>
        ) : count === 0 ? (
          <div className="py-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 opacity-30" />
            <p className="mt-3 text-sm font-bold opacity-70">Seu carrinho está vazio</p>
            <button
              onClick={() => setOpen(false)}
              className="mt-4 rounded-full px-5 py-2.5 text-xs font-bold text-white"
              style={{ background: theme.button }}
            >
              Ver cardápio
            </button>
          </div>
        ) : step === "cart" ? (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Seu carrinho</h3>
              <button onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-black/10 dark:hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3">
              {lines.map((l) => (
                <div key={l.key} className="rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-bold">{l.name}</p>
                    <p className="text-sm font-extrabold" style={{ color: theme.primary }}>
                      {formatBRL(l.quantity * (l.unit_price + l.options.reduce((s, o) => s + o.price, 0)))}
                    </p>
                  </div>
                  {l.options.length > 0 && (
                    <p className="mt-1 text-xs opacity-60">
                      {l.options.map((o) => `${o.itemName}${o.price ? ` (+${formatBRL(o.price)})` : ""}`).join(", ")}
                    </p>
                  )}
                  {l.notes && <p className="mt-1 text-xs opacity-50">📝 {l.notes}</p>}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1 rounded-full border border-slate-300 px-1.5 py-1 dark:border-slate-600">
                      <button onClick={() => setQuantity(l.key, l.quantity - 1)} className="rounded-full p-1 hover:bg-black/5 dark:hover:bg-white/10">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-xs font-extrabold">{l.quantity}</span>
                      <button onClick={() => setQuantity(l.key, l.quantity + 1)} className="rounded-full p-1 hover:bg-black/5 dark:hover:bg-white/10">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button onClick={() => remove(l.key)} className="rounded-full p-1.5 text-red-500 hover:bg-red-500/10">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700">
              <div className="flex justify-between text-sm font-bold">
                <span>Subtotal</span>
                <span>{formatBRL(subtotal)}</span>
              </div>
              <button
                onClick={() => setStep("form")}
                className="mt-4 w-full rounded-full px-5 py-3.5 text-sm font-extrabold text-white shadow-lg hover:brightness-110"
                style={{ background: theme.button }}
              >
                Continuar
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button onClick={() => setStep("cart")} className="rounded-full p-1.5 hover:bg-black/10 dark:hover:bg-white/10">
                  <X className="h-5 w-5" />
                </button>
                <h3 className="text-lg font-extrabold">Finalizar pedido</h3>
              </div>
            </div>

            {/* Modo */}
            <p className="mb-2 text-sm font-bold">Como quer receber?</p>
            <div className="mb-4 grid grid-cols-3 gap-2">
              {est.serviceModes.map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className="rounded-xl border px-2 py-2.5 text-xs font-bold transition"
                  style={{
                    borderColor: mode === m ? theme.primary : theme.darkMode ? "#334155" : "#e2e8f0",
                    background: mode === m ? `${theme.primary}14` : "transparent",
                    color: mode === m ? theme.primary : undefined,
                  }}
                >
                  {m === "delivery" ? "🚚 Entrega" : m === "pickup" ? "🏪 Retirada" : "🍽️ No local"}
                </button>
              ))}
            </div>

            {mode === "delivery" && (
              <>
                <p className="mb-2 text-sm font-bold">Endereço de entrega</p>
                <div className="mb-4 space-y-2.5">
                  {est.delivery.zones.length > 0 && (
                    <select
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600"
                    >
                      <option value="">Selecione o bairro</option>
                      {est.delivery.zones.map((z) => (
                        <option key={z.id} value={z.name}>
                          {z.name} — {z.fee > 0 ? formatBRL(z.fee) : "Grátis"}
                        </option>
                      ))}
                    </select>
                  )}
                  <div className="grid grid-cols-3 gap-2.5">
                    <input value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Rua *" className="col-span-2 w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600" />
                    <input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="Nº *" className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600" />
                  </div>
                  <input value={complement} onChange={(e) => setComplement(e.target.value)} placeholder="Complemento (opcional)" className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600" />
                  {est.delivery.zones.length === 0 && (
                    <input value={neighborhoodManual} onChange={(e) => setNeighborhoodManual(e.target.value)} placeholder="Bairro *" className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600" />
                  )}
                  <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Cidade *" className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600" />
                  <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Ponto de referência (opcional)" className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600" />
                </div>
              </>
            )}

            <p className="mb-2 text-sm font-bold">Seus dados</p>
            <div className="mb-4 space-y-2.5">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome *" className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600" />
              <input value={phone} onChange={(e) => setPhone(formatPhoneBR(e.target.value))} placeholder="WhatsApp *" type="tel" className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600" />
            </div>

            <p className="mb-2 text-sm font-bold">Pagamento</p>
            <div className="mb-2 grid grid-cols-2 gap-2">
              {(
                [
                  ["money", "💵 Dinheiro"],
                  ["pix", "⚡ PIX"],
                  ["card_debit", "💳 Débito"],
                  ["card_credit", "💳 Crédito"],
                ] as [PaymentMethod, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setPayment(value)}
                  className="rounded-xl border px-3 py-2.5 text-xs font-bold transition"
                  style={{
                    borderColor: payment === value ? theme.primary : theme.darkMode ? "#334155" : "#e2e8f0",
                    background: payment === value ? `${theme.primary}14` : "transparent",
                    color: payment === value ? theme.primary : undefined,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            {payment === "money" && (
              <input
                value={changeFor}
                onChange={(e) => setChangeFor(e.target.value)}
                placeholder="Troco para quanto? (opcional)"
                className="mb-4 w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600"
              />
            )}

            <p className="mb-2 text-sm font-bold">Cupom de desconto</p>
            <div className="mb-4 flex gap-2">
              <input
                value={couponCode}
                onChange={(e) => {
                  setCouponCode(e.target.value.toUpperCase());
                  setCouponApplied(null);
                  setCouponError(null);
                }}
                placeholder="Ex: BEMVINDO10"
                className="w-full rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm font-bold uppercase outline-none dark:border-slate-600"
              />
              <button
                onClick={() => void applyCoupon()}
                disabled={checkingCoupon || !couponCode.trim()}
                className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-extrabold disabled:opacity-50"
                style={{ color: theme.primary }}
              >
                {checkingCoupon ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Tag className="h-3.5 w-3.5" />}
                {couponApplied ? "OK" : "Aplicar"}
              </button>
            </div>
            {couponError && <p className="mb-3 -mt-2 text-xs font-bold text-red-500">{couponError}</p>}
            {couponApplied && (
              <p className="mb-3 -mt-2 text-xs font-bold text-green-600">
                Cupom {couponApplied.code}: {couponApplied.type === "free_delivery" ? "entrega grátis" : `-${formatBRL(couponApplied.discount)}`}
              </p>
            )}

            <div className="mb-2">
              <label className="mb-2 block text-sm font-bold">Observações</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Ex: interfone 22, sem talheres…" className="w-full resize-none rounded-xl border border-slate-300 bg-transparent px-4 py-2.5 text-sm outline-none dark:border-slate-600" />
            </div>

            <div className="mt-2 space-y-1.5 rounded-2xl border border-slate-200 p-4 text-sm dark:border-slate-700">
              <Row label="Subtotal" value={formatBRL(subtotal)} />
              {discount > 0 && <Row label="Desconto" value={`- ${formatBRL(discount)}`} accent="text-green-600" />}
              {mode === "delivery" && <Row label="Entrega" value={deliveryFee === 0 ? "Grátis" : formatBRL(deliveryFee)} />}
              <div className="flex justify-between pt-1.5 text-base font-extrabold">
                <span>Total</span>
                <span style={{ color: theme.primary }}>{formatBRL(total)}</span>
              </div>
            </div>

            <button
              onClick={() => void submit()}
              disabled={sending}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-extrabold text-white shadow-lg hover:brightness-110 disabled:opacity-60"
              style={{ background: theme.button }}
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
              {sending ? "Enviando…" : `Confirmar pedido · ${formatBRL(total)}`}
            </button>
            <p className="mt-2 text-center text-[11px] opacity-50">Após confirmar, você será levado ao WhatsApp para finalizar.</p>
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="flex justify-between">
      <span className="opacity-70">{label}</span>
      <span className={`font-bold ${accent ?? ""}`}>{value}</span>
    </div>
  );
}