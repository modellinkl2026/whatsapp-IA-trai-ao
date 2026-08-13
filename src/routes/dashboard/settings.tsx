import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Loader2, Plus, Save, Trash2, ExternalLink } from "lucide-react";
import { useCurrentEstablishment } from "@/components/dashboard-layout";
import { useEstablishment, useUpdateEstablishment } from "@/lib/hooks";
import { ImageUpload } from "@/components/image-upload";
import { DAY_NAMES, ESTABLISHMENT_TYPES, formatPhoneBR, slugify, SERVICE_MODES } from "@/lib/format";
import type { BusinessHour, ServiceMode } from "@/lib/types";

export const Route = createFileRoute("/dashboard/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  const { estId } = useCurrentEstablishment();
  const { data: est, isLoading } = useEstablishment(estId);
  const update = useUpdateEstablishment(estId ?? "");
  const [tab, setTab] = useState<"perfil" | "entrega" | "horarios" | "link">("perfil");
  const [saving, setSaving] = useState(false);

  if (!estId) return null;
  if (isLoading || !est) return <div className="skeleton h-40 w-full rounded-2xl" />;

  const save = async (patch: Record<string, unknown>, message = "Salvo com sucesso!") => {
    setSaving(true);
    try {
      await update.mutateAsync(patch);
      toast.success(message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao salvar");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Configurações</h1>
        <p className="text-sm text-muted-foreground">Dados, entrega, horários e link do seu cardápio</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {([
          ["perfil", "Perfil e identidade"],
          ["entrega", "Entrega"],
          ["horarios", "Horários"],
          ["link", "Link"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${tab === key ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "perfil" && <ProfileTab est={est} saving={saving} onSave={save} />}
      {tab === "entrega" && <DeliveryTab est={est} saving={saving} onSave={save} />}
      {tab === "horarios" && <HoursTab est={est} saving={saving} onSave={save} />}
      {tab === "link" && <LinkTab est={est} saving={saving} onSave={save} />}
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-bold">{title}</h2>
      {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function ProfileTab({ est, saving, onSave }: { est: NonNullable<ReturnType<typeof useEstablishment>["data"]>; saving: boolean; onSave: (patch: Record<string, unknown>, msg?: string) => void }) {
  const [name, setName] = useState(est.name);
  const [tagline, setTagline] = useState(est.tagline);
  const [description, setDescription] = useState(est.description);
  const [whatsapp, setWhatsapp] = useState(est.whatsapp);
  const [logo, setLogo] = useState<string | null>(est.logo);
  const [cover, setCover] = useState<string | null>(est.cover);
  const [type, setType] = useState(est.type);
  const [street, setStreet] = useState(est.address?.street ?? "");
  const [number, setNumber] = useState(est.address?.number ?? "");
  const [complement, setComplement] = useState(est.address?.complement ?? "");
  const [neighborhood, setNeighborhood] = useState(est.address?.neighborhood ?? "");
  const [city, setCity] = useState(est.address?.city ?? "");
  const [reference, setReference] = useState(est.address?.reference ?? "");
  const [modes, setModes] = useState<ServiceMode[]>(est.serviceModes);
  const [temporarilyClosed, setTemporarilyClosed] = useState(est.temporarilyClosed);

  const toggleMode = (m: ServiceMode) => setModes((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));

  return (
    <div className="space-y-4">
      <Section title="Identidade" subtitle="Nome, logo e descrição exibidos no cardápio">
        <div className="grid gap-4 sm:grid-cols-[150px_1fr]">
          <div>
            <p className="mb-1.5 text-sm font-semibold">Logo</p>
            <ImageUpload value={logo} onChange={setLogo} label="Logo" />
          </div>
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Nome *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Slogan</label>
              <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Os melhores hambúrgueres da cidade 🍔" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold">Descrição</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full resize-none rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
            </div>
          </div>
        </div>
        <div className="mt-4">
          <label className="mb-1.5 block text-sm font-semibold">Capa</label>
          <ImageUpload value={cover} onChange={setCover} label="Imagem de capa" className="max-w-md" />
        </div>
      </Section>

      <Section title="Contato" subtitle="O WhatsApp recebe os pedidos">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold">WhatsApp *</label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(formatPhoneBR(e.target.value))}
              className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Tipo</label>
            <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring">
              {Object.entries(ESTABLISHMENT_TYPES).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3">
          <label className="mb-1.5 block text-sm font-semibold">Formas de atendimento</label>
          <div className="flex flex-wrap gap-2">
            {Object.entries(SERVICE_MODES).map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => toggleMode(k as ServiceMode)}
                className={`rounded-full border px-4 py-2 text-xs font-bold transition ${modes.includes(k as ServiceMode) ? "border-primary bg-primary/10 text-primary" : "bg-background hover:bg-accent"}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Endereço" subtitle="Mostrado no cardápio para retirada e entrega">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Rua" value={street} onChange={setStreet} className="sm:col-span-2" />
          <Field label="Número" value={number} onChange={setNumber} />
          <Field label="Complemento" value={complement} onChange={setComplement} />
          <Field label="Bairro" value={neighborhood} onChange={setNeighborhood} />
          <Field label="Cidade" value={city} onChange={setCity} />
          <Field label="Referência" value={reference} onChange={setReference} className="sm:col-span-2" />
        </div>
      </Section>

      <Section title="Status" subtitle="Controle o funcionamento do cardápio">
        <div className="flex items-center justify-between rounded-xl border bg-background p-4">
          <div>
            <p className="text-sm font-bold">Fechado temporariamente</p>
            <p className="text-xs text-muted-foreground">Mostra "Estamos fechados no momento" aos clientes</p>
          </div>
          <button
            type="button"
            onClick={() => setTemporarilyClosed((v) => !v)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${temporarilyClosed ? "bg-red-500" : "bg-green-500"}`}
          >
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${temporarilyClosed ? "left-[22px]" : "left-0.5"}`} />
          </button>
        </div>
      </Section>

      <SaveButton
        saving={saving}
        onClick={() =>
          onSave(
            {
              name: name.trim(),
              tagline,
              description,
              whatsapp: whatsapp.replace(/\D/g, ""),
              type,
              logo,
              cover,
              address: { street, number, complement, neighborhood, city, reference },
              serviceModes: modes,
              temporarilyClosed,
            },
            "Perfil atualizado!",
          )
        }
      />
    </div>
  );
}

function DeliveryTab({ est, saving, onSave }: { est: NonNullable<ReturnType<typeof useEstablishment>["data"]>; saving: boolean; onSave: (patch: Record<string, unknown>, msg?: string) => void }) {
  const [fixedFee, setFixedFee] = useState(est.delivery.fixedFee != null ? String(est.delivery.fixedFee) : "");
  const [freeAbove, setFreeAbove] = useState(est.delivery.freeAbove != null ? String(est.delivery.freeAbove) : "");
  const [minOrder, setMinOrder] = useState(est.delivery.minOrder != null ? String(est.delivery.minOrder) : "");
  const [estimatedTime, setEstimatedTime] = useState(est.delivery.estimatedTime);
  const [zones, setZones] = useState(est.delivery.zones);

  return (
    <div className="space-y-4">
      <Section title="Taxas e limites" subtitle="Valores aplicados ao fechar o pedido">
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Taxa fixa (R$)</label>
            <input type="number" step="0.01" value={fixedFee} onChange={(e) => setFixedFee(e.target.value)} placeholder="Ex: 5,00" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Frete grátis acima de (R$)</label>
            <input type="number" step="0.01" value={freeAbove} onChange={(e) => setFreeAbove(e.target.value)} placeholder="Opcional" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold">Pedido mínimo (R$)</label>
            <input type="number" step="0.01" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} placeholder="Opcional" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
          </div>
        </div>
        <div className="mt-3">
          <label className="mb-1.5 block text-sm font-semibold">Tempo estimado</label>
          <input value={estimatedTime} onChange={(e) => setEstimatedTime(e.target.value)} placeholder="Ex: 30-45 min" className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
        </div>
      </Section>

      <Section title="Taxa por bairro" subtitle="O cliente escolhe o bairro no checkout e a taxa é aplicada automaticamente">
        <div className="space-y-2">
          {zones.map((z) => (
            <div key={z.id} className="flex items-center gap-2">
              <input
                value={z.name}
                onChange={(e) => setZones(zones.map((x) => (x.id === z.id ? { ...x, name: e.target.value } : x)))}
                placeholder="Bairro (ex: Centro)"
                className="min-w-0 flex-1 rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring"
              />
              <div className="flex items-center gap-1 text-sm">
                <span className="text-muted-foreground">R$</span>
                <input
                  type="number"
                  step="0.01"
                  value={z.fee}
                  onChange={(e) => setZones(zones.map((x) => (x.id === z.id ? { ...x, fee: Number(e.target.value) } : x)))}
                  className="w-24 rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-ring"
                />
              </div>
              <button
                type="button"
                onClick={() => setZones(zones.filter((x) => x.id !== z.id))}
                aria-label="Remover bairro"
                className="rounded-full p-2 text-red-500 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setZones([...zones, { id: crypto.randomUUID(), name: "", fee: 0 }])}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-xs font-bold text-primary hover:bg-primary/15"
          >
            <Plus className="h-3.5 w-3.5" /> Adicionar bairro
          </button>
        </div>
      </Section>

      <SaveButton
        saving={saving}
        onClick={() =>
          onSave(
            {
              delivery: {
                fixedFee: fixedFee ? Number(fixedFee) : null,
                freeAbove: freeAbove ? Number(freeAbove) : null,
                minOrder: minOrder ? Number(minOrder) : null,
                estimatedTime,
                zones: zones.filter((z) => z.name.trim()),
              },
            },
            "Entrega atualizada!",
          )
        }
      />
    </div>
  );
}

function HoursTab({ est, saving, onSave }: { est: NonNullable<ReturnType<typeof useEstablishment>["data"]>; saving: boolean; onSave: (patch: Record<string, unknown>, msg?: string) => void }) {
  const [hours, setHours] = useState<BusinessHour[]>(
    DAY_NAMES.map((_, day) => est.hours.find((h) => h.day === day) ?? { day, open: "18:00", close: "23:00", closed: false }),
  );

  return (
    <div className="space-y-4">
      <Section title="Horários de funcionamento" subtitle="Dias e horários em que o estabelecimento atende">
        <div className="space-y-2">
          {hours.map((h) => (
            <div key={h.day} className="flex items-center gap-3 rounded-xl border bg-background px-4 py-3">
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
                  <input type="time" value={h.open} onChange={(e) => setHours(hours.map((x) => (x.day === h.day ? { ...x, open: e.target.value } : x)))} className="rounded-lg border border-input bg-background px-2 py-1.5 text-sm outline-none focus:border-ring" />
                  <span className="text-muted-foreground">até</span>
                  <input type="time" value={h.close} onChange={(e) => setHours(hours.map((x) => (x.day === h.day ? { ...x, close: e.target.value } : x)))} className="rounded-lg border border-input bg-background px-2 py-1.5 text-sm outline-none focus:border-ring" />
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>
      <SaveButton saving={saving} onClick={() => onSave({ hours }, "Horários atualizados!")} />
    </div>
  );
}

function LinkTab({ est, saving, onSave }: { est: NonNullable<ReturnType<typeof useEstablishment>["data"]>; saving: boolean; onSave: (patch: Record<string, unknown>, msg?: string) => void }) {
  const [slug, setSlug] = useState(est.slug);
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  const check = async (value: string) => {
    setSlug(value);
    setAvailable(null);
    const normalized = slugify(value);
    if (normalized.length < 3 || normalized === est.slug) {
      setAvailable(normalized === est.slug ? true : null);
      return;
    }
    setChecking(true);
    try {
      const res = await fetch("/api/establishments/slug-check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug: normalized, ignoreId: est.id }),
      });
      const payload = (await res.json()) as { data?: { available?: boolean } };
      setAvailable(Boolean(payload.data?.available));
    } finally {
      setChecking(false);
    }
  };

  const url = `${window.location.origin}/${est.slug}`;
  const normalizedSlug = slugify(slug);

  return (
    <div className="space-y-4">
      <Section title="Link personalizado" subtitle="Este é o endereço que seus clientes vão acessar">
        <div className="flex items-center gap-1 rounded-xl border border-input bg-background px-4 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
          <span className="text-sm text-muted-foreground">{window.location.origin}/</span>
          <input
            value={slug}
            onChange={(e) => void check(e.target.value)}
            className="w-full bg-transparent py-3 text-sm font-bold outline-none"
          />
          {checking && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          {!checking && available !== null && (
            <span className={`text-xs font-bold ${available ? "text-green-600" : "text-red-500"}`}>{available ? "disponível" : "em uso"}</span>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={`/${est.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold hover:bg-accent">
            <ExternalLink className="h-3.5 w-3.5" /> Abrir cardápio
          </a>
          <button
            onClick={() => {
              void navigator.clipboard.writeText(url);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold hover:bg-accent"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />} Copiar link
          </button>
        </div>
      </Section>
      <SaveButton
        saving={saving}
        disabled={available === false || normalizedSlug.length < 3}
        onClick={() => {
          if (available === false) return toast.error("Este link já está em uso");
          onSave({ slug: normalizedSlug }, "Link atualizado!");
        }}
      />
    </div>
  );
}

function Field({ label, value, onChange, className = "" }: { label: string; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-semibold">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30" />
    </div>
  );
}

function SaveButton({ saving, onClick, disabled }: { saving: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={saving || disabled}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 hover:brightness-110 disabled:opacity-60 sm:w-auto sm:px-10"
    >
      {saving && <Loader2 className="h-4 w-4 animate-spin" />}
      <Save className="h-4 w-4" /> Salvar alterações
    </button>
  );
}