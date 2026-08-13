import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarDays, Percent, Plus, ShoppingCart, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useCurrentEstablishment } from "@/components/dashboard-layout";
import { useCoupons, useSaveCoupon, useDeleteCoupon } from "@/lib/hooks";
import { formatBRL, formatDate } from "@/lib/format";
import type { Coupon } from "@/lib/types";

export const Route = createFileRoute("/dashboard/coupons")({
  component: CouponsPage,
});

const EMPTY: Omit<Coupon, "id" | "used_count" | "created_at"> = {
  establishment_id: "",
  code: "",
  type: "percent",
  value: 10,
  min_order: null,
  starts_at: null,
  expires_at: null,
  max_uses: null,
  active: true,
};

function CouponsPage() {
  const { estId } = useCurrentEstablishment();
  const { data: coupons } = useCoupons(estId);
  const saveMutation = useSaveCoupon();
  const deleteMutation = useDeleteCoupon();
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [editing, setEditing] = useState<Coupon | null>(null);

  const save = async () => {
    if (!form) return;
    if (!form.code.trim()) return toast.error("Informe o código do cupom");
    try {
      await saveMutation.mutateAsync({
        establishmentId: estId ?? "",
        id: editing?.id,
        code: form.code.trim().toUpperCase().replace(/\s/g, ""),
        type: form.type,
        value: Number(form.value) || 0,
        min_order: form.min_order != null && form.min_order > 0 ? Number(form.min_order) : null,
        starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
        expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
        max_uses: form.max_uses != null && form.max_uses > 0 ? Number(form.max_uses) : null,
        active: form.active,
      });
      toast.success(editing ? "Cupom atualizado!" : "Cupom criado!");
      setForm(null);
      setEditing(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao salvar");
    }
  };

  const remove = async (c: Coupon) => {
    if (!window.confirm(`Excluir o cupom ${c.code}?`)) return;
    try {
      await deleteMutation.mutateAsync({ id: c.id, establishmentId: estId ?? "" });
      toast.success("Cupom excluído");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao excluir");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Cupons</h1>
          <p className="text-sm text-muted-foreground">Descontos por porcentagem, valor fixo ou frete grátis</p>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setForm({ ...EMPTY, type: "percent", value: 10 });
          }}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Novo cupom
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {(coupons ?? []).map((c) => (
          <div key={c.id} className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Tag className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono text-sm font-extrabold tracking-wider">{c.code}</p>
                  <p className="text-xs text-muted-foreground">
                    {c.type === "percent" && `${c.value}% de desconto`}
                    {c.type === "fixed" && `${formatBRL(c.value)} de desconto`}
                    {c.type === "free_delivery" && "Frete grátis"}
                    {c.min_order != null && ` · mín. ${formatBRL(c.min_order)}`}
                  </p>
                </div>
              </div>
              <span
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${c.active ? "bg-green-500" : "bg-muted"}`}
              >
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${c.active ? "left-[22px]" : "left-0.5"}`} />
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {c.expires_at ? `Até ${formatDate(c.expires_at)}` : "Sem validade"}
              </span>
              <span>{c.max_uses != null ? `${c.used_count}/${c.max_uses} usos` : `${c.used_count} usos`}</span>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => {
                  setEditing(c);
                  setForm({ ...EMPTY, code: c.code, type: c.type, value: c.value, min_order: c.min_order, starts_at: c.starts_at, expires_at: c.expires_at, max_uses: c.max_uses, active: c.active });
                }}
                className="flex-1 rounded-lg border py-2 text-xs font-bold hover:bg-accent"
              >
                Editar
              </button>
              <button onClick={() => void remove(c)} className="rounded-lg border border-red-500/30 px-3 py-2 text-red-500 hover:bg-red-500/10" aria-label="Excluir cupom">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {(coupons ?? []).length === 0 && (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
          <Percent className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-bold">Nenhum cupom ainda</p>
          <p className="mt-1 text-xs text-muted-foreground">Crie um cupom como BEMVINDO10 para atrair os primeiros clientes.</p>
        </div>
      )}

      {form && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => setForm(null)}>
          <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-card p-6 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-extrabold">{editing ? "Editar cupom" : "Novo cupom"}</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Código *</label>
                <input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="BEMVINDO10"
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 font-mono text-sm font-bold uppercase outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Tipo</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as Coupon["type"] })}
                    className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
                  >
                    <option value="percent">Porcentagem (%)</option>
                    <option value="fixed">Valor fixo (R$)</option>
                    <option value="free_delivery">Frete grátis</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">{form.type === "percent" ? "Valor (%)" : form.type === "fixed" ? "Valor (R$)" : "Valor"}</label>
                  <input
                    type="number"
                    step="0.01"
                    disabled={form.type === "free_delivery"}
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                    className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring disabled:opacity-50"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Pedido mínimo (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Opcional"
                    value={form.min_order ?? ""}
                    onChange={(e) => setForm({ ...form, min_order: e.target.value ? Number(e.target.value) : null })}
                    className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Limite de usos</label>
                  <input
                    type="number"
                    placeholder="Ilimitado"
                    value={form.max_uses ?? ""}
                    onChange={(e) => setForm({ ...form, max_uses: e.target.value ? Number(e.target.value) : null })}
                    className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Início</label>
                  <input
                    type="date"
                    value={form.starts_at ? form.starts_at.slice(0, 10) : ""}
                    onChange={(e) => setForm({ ...form, starts_at: e.target.value ? new Date(`${e.target.value}T00:00:00`).toISOString() : null })}
                    className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold">Validade</label>
                  <input
                    type="date"
                    value={form.expires_at ? form.expires_at.slice(0, 10) : ""}
                    onChange={(e) => setForm({ ...form, expires_at: e.target.value ? new Date(`${e.target.value}T23:59:59`).toISOString() : null })}
                    className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 accent-[var(--color-primary)]" />
                Cupom ativo
              </label>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setForm(null)} className="flex-1 rounded-xl border py-3 text-sm font-bold hover:bg-accent">
                  Cancelar
                </button>
                <button
                  onClick={() => void save()}
                  disabled={saveMutation.isPending}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:brightness-110 disabled:opacity-60"
                >
                  <ShoppingCart className="h-4 w-4" /> Salvar cupom
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}