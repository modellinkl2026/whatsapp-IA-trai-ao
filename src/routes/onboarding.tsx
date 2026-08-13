import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Loader2, Sparkles, UtensilsCrossed } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { apiFetch } from "@/lib/api-client";
import { ImageUpload } from "@/components/image-upload";
import { slugify, DAY_NAMES, ESTABLISHMENT_TYPES, SERVICE_MODES, formatPhoneBR } from "@/lib/format";
import type { BusinessHour, Establishment, EstablishmentType, ServiceMode } from "@/lib/types";

export const Route = createFileRoute("/onboarding")({
  component: OnboardingPage,
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.fetchQuery({
      queryKey: ["auth-me"],
      queryFn: () => apiFetch<unknown>("/api/auth/me").catch(() => null),
    }).catch(() => null);
    if (!user) throw redirect({ to: "/login" });
  },
});

const TOTAL_STEPS = 9;

function OnboardingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [type, setType] = useState<EstablishmentType>("lanchonete");
  const [logo, setLogo] = useState<string | null>(null);
  const [cover, setCover] = useState<string | null>(null);
  const [whatsapp, setWhatsapp] = useState("");
  const [address, setAddress] = useState({ street: "", number: "", complement: "", neighborhood: "", city: "", reference: "" });
  const [hours, setHours] = useState<BusinessHour[]>(
    [0, 1, 2, 3, 4, 5, 6].map((day) => ({ day, open: "18:00", close: "23:00", closed: false })),
  );
  const [serviceModes, setServiceModes] = useState<ServiceMode[]>(["delivery"]);
  const [slugChecking, setSlugChecking] = useState(false);

  const toggleMode = (mode: ServiceMode) => {
    setServiceModes((prev) => (prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]));
  };

  const next = async () => {
    if (step === 0) {
      if (!name.trim()) return toast.error("Informe o nome do estabelecimento");
      if (slug.length < 3) return toast.error("O link precisa ter pelo menos 3 caracteres");
      setSlugChecking(true);
      try {
        const { available } = await apiFetch<{ available: boolean }>("/api/establishments/slug-check", {
          method: "POST",
          body: JSON.stringify({ slug }),
        });
        if (!available) return toast.error("Este link já está em uso. Tente outro.");
      } catch {
        /* noop */
      } finally {
        setSlugChecking(false);
      }
    }
    if (step === 4 && whatsapp.replace(/\D/g, "").length < 10) return toast.error("Informe um WhatsApp válido com DDD");
    if (step === 5 && (!address.street || !address.number || !address.neighborhood || !address.city)) {
      return toast.error("Preencha rua, número, bairro e cidade");
    }
    if (step === 6 && !hours.some((h) => !h.closed)) return toast.error("Marque ao menos um dia de funcionamento");
    if (step === 7 && serviceModes.length === 0) return toast.error("Escolha ao menos uma forma de atendimento");
    setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
  };

  const publish = async () => {
    setSaving(true);
    try {
      const est = await apiFetch<Establishment>("/api/establishments", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          slug,
          type,
          logo,
          cover,
          whatsapp: whatsapp.replace(/\D/g, ""),
          phone: whatsapp.replace(/\D/g, ""),
          description: "",
          tagline: "",
          address: {
            street: address.street,
            number: address.number,
            complement: address.complement,
            neighborhood: address.neighborhood,
            city: address.city,
            reference: address.reference,
          },
          serviceModes,
          delivery: { fixedFee: null, freeAbove: null, minOrder: null, estimatedTime: "30-45 min", zones: [] },
          hours,
          temporarilyClosed: false,
          status: "active",
        }),
      });
      toast.success(`Cardápio de ${est.name} publicado! 🎉`);
      navigate({ to: "/dashboard/menu" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao publicar");
    } finally {
      setSaving(false);
    }
  };

  const progress = ((step + 1) / TOTAL_STEPS) * 100;
  const firstName = user?.name.split(" ")[0] ?? "";

  return (
    <div className="min-h-screen bg-muted/40 pb-24">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-2 font-extrabold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <UtensilsCrossed className="h-4 w-4" />
            </span>
            <span>
              Cardápio<span className="text-primary">Digital</span>
            </span>
          </div>
          <span className="text-xs font-semibold text-muted-foreground">
            Etapa {step + 1} de {TOTAL_STEPS}
          </span>
        </div>
        <div className="h-1 bg-muted">
          <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-10">
        <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          {step === 0 && (
            <Step title={`Olá, ${firstName} 👋`} subtitle="Vamos montar seu cardápio. Primeiro, o nome do seu negócio.">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Nome do estabelecimento</label>
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slug || slug === slugify(name)) setSlug(slugify(e.target.value) || "");
                  }}
                  placeholder="Ex: Pizzaria do João"
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-base outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Link do seu cardápio</label>
                <div className="flex items-center gap-1 rounded-xl border border-input bg-background px-4 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
                  <span className="text-sm text-muted-foreground">seusite.com.br/</span>
                  <input
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    placeholder="pizzariadojoao"
                    className="w-full bg-transparent py-3 text-sm font-semibold outline-none"
                  />
                  {slugChecking && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                  {!slugChecking && slug.length >= 3 && <Check className="h-4 w-4 text-green-600" />}
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">Apenas letras e números, sem espaços. Pode ser alterado depois.</p>
              </div>
            </Step>
          )}

          {step === 1 && (
            <Step title="Qual o tipo do seu negócio?" subtitle="Isso nos ajuda a sugerir os recursos ideais.">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {Object.entries(ESTABLISHMENT_TYPES).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setType(key as EstablishmentType)}
                    className={`rounded-xl border px-4 py-3.5 text-sm font-semibold transition ${
                      type === key ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20" : "border-input bg-background hover:border-ring"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 2 && (
            <Step title="Sua logo" subtitle="Aparece no topo do cardápio e no QR Code. Sem logo? Deixe vazio por enquanto.">
              <ImageUpload value={logo} onChange={setLogo} label="Enviar logo" className="mx-auto max-w-xs" />
            </Step>
          )}

          {step === 3 && (
            <Step title="Imagem de capa" subtitle="Uma foto bonita do seu negócio dá destaque ao cardápio.">
              <ImageUpload value={cover} onChange={setCover} label="Enviar imagem de capa" className="mx-auto max-w-sm" />
            </Step>
          )}

          {step === 4 && (
            <Step title="WhatsApp" subtitle="Os pedidos chegarão formatados e organizados neste número.">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">WhatsApp com DDD</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(formatPhoneBR(e.target.value))}
                  placeholder="(11) 99999-9999"
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-base outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
                />
              </div>
            </Step>
          )}

          {step === 5 && (
            <Step title="Endereço" subtitle="Usado para calcular a entrega e aparecer no cardápio.">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Rua" value={address.street} onChange={(v) => setAddress({ ...address, street: v })} placeholder="Rua das Flores" className="sm:col-span-2" />
                <Field label="Número" value={address.number} onChange={(v) => setAddress({ ...address, number: v })} placeholder="123" />
                <Field label="Complemento" value={address.complement} onChange={(v) => setAddress({ ...address, complement: v })} placeholder="Loja 2 (opcional)" />
                <Field label="Bairro" value={address.neighborhood} onChange={(v) => setAddress({ ...address, neighborhood: v })} placeholder="Centro" />
                <Field label="Cidade" value={address.city} onChange={(v) => setAddress({ ...address, city: v })} placeholder="São Paulo" />
                <Field label="Ponto de referência" value={address.reference} onChange={(v) => setAddress({ ...address, reference: v })} placeholder="Próximo à praça (opcional)" className="sm:col-span-2" />
              </div>
            </Step>
          )}

          {step === 6 && (
            <Step title="Horários de funcionamento" subtitle="Quando o estabelecimento está aberto? Dá para ajustar depois.">
              <div className="space-y-2">
                {hours.map((h) => (
                  <div key={h.day} className="flex items-center gap-3 rounded-xl border bg-background px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => setHours(hours.map((x) => (x.day === h.day ? { ...x, closed: !x.closed } : x)))}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition ${h.closed ? "bg-muted" : "bg-primary"}`}
                      aria-label={`Alternar ${DAY_NAMES[h.day]}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${h.closed ? "left-0.5" : "left-[22px]"}`} />
                    </button>
                    <span className={`w-20 text-sm font-semibold ${h.closed ? "text-muted-foreground line-through" : ""}`}>{DAY_NAMES[h.day]}</span>
                    {!h.closed && (
                      <div className="ml-auto flex items-center gap-2">
                        <input
                          type="time"
                          value={h.open}
                          onChange={(e) => setHours(hours.map((x) => (x.day === h.day ? { ...x, open: e.target.value } : x)))}
                          className="rounded-lg border border-input bg-background px-2 py-1.5 text-sm outline-none focus:border-ring"
                        />
                        <span className="text-muted-foreground">até</span>
                        <input
                          type="time"
                          value={h.close}
                          onChange={(e) => setHours(hours.map((x) => (x.day === h.day ? { ...x, close: e.target.value } : x)))}
                          className="rounded-lg border border-input bg-background px-2 py-1.5 text-sm outline-none focus:border-ring"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Step>
          )}

          {step === 7 && (
            <Step title="Como vocês atendem?" subtitle="Selecione todas as formas de atendimento oferecidas.">
              <div className="grid gap-2.5">
                {Object.entries(SERVICE_MODES).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleMode(key as ServiceMode)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-sm font-semibold transition ${
                      serviceModes.includes(key as ServiceMode)
                        ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20"
                        : "border-input bg-background hover:border-ring"
                    }`}
                  >
                    {label}
                    {serviceModes.includes(key as ServiceMode) && <Check className="h-5 w-5" />}
                  </button>
                ))}
              </div>
            </Step>
          )}

          {step === 8 && (
            <div className="flex flex-col items-center py-4 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Sparkles className="h-8 w-8" />
              </span>
              <h2 className="mt-5 text-2xl font-extrabold tracking-tight">Tudo pronto! 🎉</h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Seu cardápio será publicado no link{" "}
                <span className="font-bold text-foreground">seusite.com.br/{slug}</span>. Você pode continuar configurando: produtos, fotos,
                preços, personalização e muito mais no painel.
              </p>
              <div className="mt-4 w-full max-w-sm rounded-xl border bg-muted/50 p-4 text-left text-sm">
                <p className="font-bold">{name || "Seu estabelecimento"}</p>
                <p className="mt-1 text-muted-foreground">
                  {ESTABLISHMENT_TYPES[type]} · {serviceModes.map((m) => SERVICE_MODES[m]).join(", ")}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 rounded-full border bg-background px-5 py-2.5 text-sm font-semibold transition hover:bg-accent"
            >
              <ArrowLeft className="h-4 w-4" /> Voltar
            </button>
          ) : (
            <span />
          )}
          {step < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={() => void next()}
              disabled={slugChecking}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-7 py-2.5 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
            >
              Continuar <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void publish()}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-2.5 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Publicar cardápio
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

function Step({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="animate-soft-rise">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
      <div className="mt-6 space-y-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-semibold">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
      />
    </div>
  );
}