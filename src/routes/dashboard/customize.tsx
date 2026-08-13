import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Palette, Check } from "lucide-react";
import { toast } from "sonner";
import { useCurrentEstablishment } from "@/components/dashboard-layout";
import { useTheme, useSaveTheme } from "@/lib/hooks";
import { FONTS, THEME_TEMPLATES, TEMPLATE_COLORS } from "@/lib/format";

export const Route = createFileRoute("/dashboard/customize")({
  component: CustomizePage,
});

function CustomizePage() {
  const { estId } = useCurrentEstablishment();
  const { data: theme, isLoading } = useTheme(estId);
  const saveMutation = useSaveTheme();
  const [saving, setSaving] = useState(false);

  if (!estId) return null;
  if (isLoading || !theme) return <div className="skeleton h-40 w-full rounded-2xl" />;

  const save = async () => {
    setSaving(true);
    try {
      await saveMutation.mutateAsync({ establishmentId: estId, theme });
      toast.success("Visual salvo! Seu cardápio já está com a nova aparência.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao salvar");
    } finally {
      setSaving(false);
    }
  };

  const applyTemplate = (template: string) => {
    const colors = TEMPLATE_COLORS[template] ?? TEMPLATE_COLORS.moderno;
    saveMutation.mutateAsync({ establishmentId: estId, theme: { template, ...colors } }).catch(() => undefined);
    toast.success(`Template ${THEME_TEMPLATES[template]} aplicado!`);
  };

  const set = (patch: Record<string, string | boolean>) => {
    saveMutation.mutateAsync({ establishmentId: estId, theme: patch }).catch(() => undefined);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            <Palette className="h-6 w-6 text-primary" /> Personalizar cardápio
          </h1>
          <p className="text-sm text-muted-foreground">As mudanças são aplicadas em tempo real no cardápio público</p>
        </div>
        <button
          onClick={() => void save()}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground hover:brightness-110 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          Salvar visual
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {/* Templates */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-bold">Templates prontos</h2>
            <p className="text-xs text-muted-foreground">Um clique aplica um visual profissional completo</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Object.entries(THEME_TEMPLATES).map(([key, label]) => {
                const c = TEMPLATE_COLORS[key] ?? TEMPLATE_COLORS.moderno;
                const active = theme.template === key;
                return (
                  <button
                    key={key}
                    onClick={() => applyTemplate(key)}
                    className={`relative overflow-hidden rounded-xl border p-3 text-left transition ${active ? "border-primary ring-2 ring-primary/25" : "hover:border-ring"}`}
                  >
                    <div className="flex h-8 gap-1">
                      <span className="w-1/3 rounded-md" style={{ background: c.primary }} />
                      <span className="w-1/3 rounded-md" style={{ background: c.secondary }} />
                      <span className="w-1/3 rounded-md" style={{ background: c.background }} />
                    </div>
                    <p className="mt-2 text-xs font-bold">{label}</p>
                    {active && (
                      <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cores */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-bold">Cores</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <ColorField label="Cor principal" value={theme.primary} onChange={(v) => set({ primary: v })} />
              <ColorField label="Cor secundária" value={theme.secondary} onChange={(v) => set({ secondary: v })} />
              <ColorField label="Cor dos botões" value={theme.button} onChange={(v) => set({ button: v })} />
              <ColorField label="Cor do texto" value={theme.text} onChange={(v) => set({ text: v })} />
              <ColorField label="Fundo" value={theme.background} onChange={(v) => set({ background: v })} />
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <label className="mb-1.5 block text-sm font-semibold">Tema escuro</label>
                  <p className="text-xs text-muted-foreground">Fundo escuro com texto claro</p>
                </div>
                <button
                  type="button"
                  onClick={() => set({ darkMode: !theme.darkMode })}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${theme.darkMode ? "bg-primary" : "bg-muted"}`}
                >
                  <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${theme.darkMode ? "left-[22px]" : "left-0.5"}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Fonte e layout */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="text-sm font-bold">Fonte e layout</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Fonte</label>
                <select value={theme.font} onChange={(e) => set({ font: e.target.value })} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring">
                  {FONTS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Formato dos produtos</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => set({ cardStyle: "row" })}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${theme.cardStyle === "row" ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent"}`}
                  >
                    Foto à esquerda
                  </button>
                  <button
                    type="button"
                    onClick={() => set({ cardStyle: "grid" })}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${theme.cardStyle === "grid" ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent"}`}
                  >
                    Card em grade
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Tamanho das imagens</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["sm", "md", "lg"] as const).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => set({ imageSize: size })}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${theme.imageSize === size ? "border-primary bg-primary/10 text-primary" : "hover:bg-accent"}`}
                    >
                      {size === "sm" ? "Pequena" : size === "md" ? "Média" : "Grande"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <p className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">Pré-visualização</p>
          <PhonePreview theme={theme} />
        </div>
      </div>
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className="flex items-center gap-2 rounded-xl border border-input bg-background px-3 py-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent p-0" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent font-mono text-sm uppercase outline-none" />
      </div>
    </div>
  );
}

function PhonePreview({ theme }: { theme: { primary: string; secondary: string; button: string; text: string; background: string; font: string; darkMode: boolean; cardStyle: string } }) {
  const bg = theme.darkMode ? "#0f172a" : theme.background;
  const text = theme.darkMode ? "#f8fafc" : theme.text;
  const muted = theme.darkMode ? "#94a3b8" : "#64748b";

  return (
    <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-[2rem] border-4 border-muted-foreground/20 bg-card shadow-2xl">
      <div
        style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}
        className="flex h-20 items-center justify-center"
      >
        <span className="text-3xl">🍔</span>
      </div>
      <div style={{ background: bg, color: text, fontFamily: theme.font }} className="p-4">
        <p className="text-center text-lg font-extrabold">Pizzaria Demo</p>
        <p className="text-center text-xs" style={{ color: muted }}>Os melhores hambúrgueres da cidade 🍔</p>
        <button
          style={{ background: theme.button, color: "#ffffff" }}
          className="mt-3 w-full rounded-full py-2.5 text-xs font-extrabold"
        >
          PEDIR AGORA
        </button>
        <div className="mt-3 flex gap-1.5 overflow-hidden">
          {["🍕 Pizzas", "🍔 Lanches", "🍟 Porções"].map((c) => (
            <span key={c} className="shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-bold" style={{ borderColor: `${theme.primary}55`, color: theme.primary }}>
              {c}
            </span>
          ))}
        </div>
        <div className={`mt-3 grid ${theme.cardStyle === "grid" ? "grid-cols-2" : "grid-cols-1"} gap-2`}>
          {[
            { n: "X-Bacon", p: "R$ 29,90" },
            { n: "Batata Especial", p: "R$ 24,90" },
          ].map((p) => (
            <div key={p.n} className="rounded-xl border p-2.5" style={{ background: theme.darkMode ? "#1e293b" : "#ffffff", borderColor: theme.darkMode ? "#334155" : "#e2e8f0" }}>
              <div className="h-10 rounded-lg" style={{ background: `${theme.primary}22` }} />
              <p className="mt-1.5 text-[10px] font-bold" style={{ color: text }}>{p.n}</p>
              <p className="text-[10px] font-extrabold" style={{ color: theme.primary }}>{p.p}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}