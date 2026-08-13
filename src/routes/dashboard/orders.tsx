import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { BellRing, Check, CheckCheck, ChevronDown, Loader2, MessageCircle, Timer, UtensilsCrossed, X } from "lucide-react";
import { toast } from "sonner";
import { useCurrentEstablishment } from "@/components/dashboard-layout";
import { useOrders, useUpdateOrderStatus } from "@/lib/hooks";
import { formatBRL, formatDateTime, ORDER_STATUS, PAYMENT_LABELS, SERVICE_MODES, toWhatsappNumber } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

export const Route = createFileRoute("/dashboard/orders")({
  component: OrdersPage,
});

const FLOW: OrderStatus[] = ["new", "confirmed", "preparing", "delivering", "completed"];

function playSound() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const notes = [660, 880, 990];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + i * 0.18 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.17);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.18);
      osc.stop(ctx.currentTime + i * 0.18 + 0.2);
    });
  } catch {
    /* noop */
  }
}

function OrdersPage() {
  const { estId } = useCurrentEstablishment();
  const { data: orders } = useOrders(estId);
  const updateStatus = useUpdateOrderStatus();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const seenIds = useRef<Set<string>>(new Set());

  // Notificação sonora + toast para pedidos novos
  useEffect(() => {
    const newOnes = (orders ?? []).filter((o) => o.status === "new" && !seenIds.current.has(o.id));
    for (const o of newOnes) {
      seenIds.current.add(o.id);
      if (soundEnabled) playSound();
      toast.info(`🔔 Novo pedido #${o.number} — ${o.customer.name}`, { duration: 6000 });
    }
  }, [orders, soundEnabled]);

  const filtered = useMemo(() => {
    const list = orders ?? [];
    if (filter === "all") return list;
    return list.filter((o) => o.status === filter);
  }, [orders, filter]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: (orders ?? []).length };
    for (const o of orders ?? []) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders]);

  const advance = async (o: Order) => {
    const idx = FLOW.indexOf(o.status);
    if (idx === -1 || idx === FLOW.length - 1) return;
    const next = FLOW[idx + 1];
    try {
      await updateStatus.mutateAsync({ id: o.id, establishmentId: estId ?? "", status: next });
      toast.success(`Pedido #${o.number}: ${ORDER_STATUS[next].label}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao atualizar");
    }
  };

  const cancel = async (o: Order) => {
    if (!window.confirm(`Cancelar o pedido #${o.number}?`)) return;
    try {
      await updateStatus.mutateAsync({ id: o.id, establishmentId: estId ?? "", status: "canceled" });
      toast.success("Pedido cancelado");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao cancelar");
    }
  };

  const whatsappLink = (o: Order) =>
    `https://wa.me/${toWhatsappNumber(o.customer.phone)}?text=${encodeURIComponent(`Olá, ${o.customer.name}! Sobre o pedido #${o.number}...`)}`;

  if (!estId) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Pedidos</h1>
          <p className="text-sm text-muted-foreground">Acompanhe e atualize o status dos pedidos</p>
        </div>
        <button
          onClick={() => setSoundEnabled((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
            soundEnabled ? "border-primary/40 bg-primary/10 text-primary" : "text-muted-foreground"
          }`}
        >
          <BellRing className="h-4 w-4" /> Som {soundEnabled ? "ligado" : "desligado"}
        </button>
      </div>

      {/* Filtros */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(["all", ...FLOW, "canceled"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
              filter === s ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent"
            }`}
          >
            {s === "all" ? "Todos" : ORDER_STATUS[s].label} ({counts[s] ?? 0})
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
          <Timer className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-bold">Nenhum pedido {filter !== "all" ? "neste status" : "ainda"}</p>
          <p className="mt-1 text-xs text-muted-foreground">Os pedidos enviados pelo seu cardápio aparecem aqui em tempo real.</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((o) => {
          const isExpanded = expanded === o.id;
          const flowIdx = FLOW.indexOf(o.status);
          const active = o.status !== "canceled" && o.status !== "completed";
          return (
            <div key={o.id} className={`overflow-hidden rounded-2xl border bg-card shadow-sm ${o.status === "new" ? "border-yellow-500/50 ring-2 ring-yellow-500/15" : ""}`}>
              <button onClick={() => setExpanded(isExpanded ? null : o.id)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5">
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UtensilsCrossed className="h-5 w-5" />
                  {o.status === "new" && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-500 opacity-75" />
                      <span className="relative inline-flex h-3 w-3 rounded-full bg-yellow-500" />
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">
                    #{o.number} · {o.customer.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(o.created_at)} · {SERVICE_MODES[o.delivery_mode]} · {PAYMENT_LABELS[o.payment_method]}
                  </p>
                </div>
                <span className={`hidden rounded-full border px-2.5 py-1 text-[11px] font-bold sm:inline ${ORDER_STATUS[o.status].color}`}>
                  {ORDER_STATUS[o.status].label}
                </span>
                <span className="text-sm font-extrabold">{formatBRL(o.total)}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${isExpanded ? "rotate-180" : ""}`} />
              </button>

              {isExpanded && (
                <div className="border-t bg-muted/20 px-4 py-4 sm:px-5">
                  {/* Timeline de status */}
                  {o.status !== "canceled" && (
                    <div className="mb-4 flex items-center gap-1">
                      {FLOW.map((s, i) => (
                        <div key={s} className="flex flex-1 flex-col items-center gap-1">
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${
                              i < flowIdx || (i === flowIdx && o.status === s)
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {i < flowIdx || (i === flowIdx && o.status === "completed") ? <Check className="h-3.5 w-3.5" /> : i + 1}
                          </span>
                          <span className={`hidden text-[10px] sm:block ${i <= flowIdx ? "font-bold text-primary" : "text-muted-foreground"}`}>
                            {ORDER_STATUS[s].label.split(" ")[0]}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Itens</h3>
                      <div className="mt-2 space-y-2">
                        {o.items.map((item) => (
                          <div key={item.id} className="rounded-xl border bg-card p-3">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-bold">
                                {item.quantity}x {item.name}
                              </p>
                              <p className="text-sm font-extrabold">{formatBRL(item.total)}</p>
                            </div>
                            {item.options.length > 0 && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                {item.options.map((op) => `${op.itemName} (+R$ ${op.price.toFixed(2)})`).join(" · ")}
                              </p>
                            )}
                            {item.notes && <p className="mt-1 text-xs italic text-muted-foreground">Obs: {item.notes}</p>}
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 space-y-1 border-t pt-3 text-sm">
                        <p className="flex justify-between text-muted-foreground">
                          <span>Subtotal</span> <span>{formatBRL(o.subtotal)}</span>
                        </p>
                        <p className="flex justify-between text-muted-foreground">
                          <span>Entrega</span> <span>{o.delivery_fee > 0 ? formatBRL(o.delivery_fee) : "Grátis"}</span>
                        </p>
                        {o.discount > 0 && (
                          <p className="flex justify-between text-green-600">
                            <span>Cupom {o.coupon_code}</span> <span>-{formatBRL(o.discount)}</span>
                          </p>
                        )}
                        <p className="flex justify-between pt-1 text-base font-extrabold">
                          <span>Total</span> <span>{formatBRL(o.total)}</span>
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="rounded-xl border bg-card p-3 text-sm">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Cliente</h3>
                        <p className="mt-1.5 font-bold">{o.customer.name}</p>
                        <p>{o.customer.phone}</p>
                        {o.customer.address && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {o.customer.address.street}, {o.customer.address.number}
                            {o.customer.address.complement && ` — ${o.customer.address.complement}`} · {o.customer.address.neighborhood},{" "}
                            {o.customer.address.city}
                            {o.customer.address.reference && <span className="block">Ref: {o.customer.address.reference}</span>}
                          </p>
                        )}
                      </div>
                      <div className="rounded-xl border bg-card p-3 text-sm">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Pagamento</h3>
                        <p className="mt-1.5 font-bold">{PAYMENT_LABELS[o.payment_method]}</p>
                        {o.change_for && <p className="text-xs text-muted-foreground">Troco para {formatBRL(Number(o.change_for))}</p>}
                        {o.notes && <p className="mt-1 text-xs italic text-muted-foreground">Obs: {o.notes}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {active && flowIdx < FLOW.length - 1 && (
                      <button
                        onClick={() => void advance(o)}
                        disabled={updateStatus.isPending}
                        className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:brightness-110 disabled:opacity-60"
                      >
                        {updateStatus.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                        Avançar para: {ORDER_STATUS[FLOW[flowIdx + 1]].label}
                      </button>
                    )}
                    {active && (
                      <button
                        onClick={() => void cancel(o)}
                        className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-500/10 px-5 py-2.5 text-sm font-bold text-red-600 hover:bg-red-500/15"
                      >
                        <X className="h-4 w-4" /> Cancelar pedido
                      </button>
                    )}
                    {o.status === "completed" && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-500/10 px-4 py-2.5 text-sm font-bold text-green-600">
                        <CheckCheck className="h-4 w-4" /> Pedido concluído
                      </span>
                    )}
                    <a
                      href={whatsappLink(o)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold hover:bg-accent"
                    >
                      <MessageCircle className="h-4 w-4 text-green-600" /> Falar no WhatsApp
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}