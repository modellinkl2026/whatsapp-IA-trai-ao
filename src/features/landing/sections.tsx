import { useEffect, useRef, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowRight,
  EyeOff,
  GalleryHorizontalEnd,
  Ghost,
  Lock,
  MapPin,
  Mic,
  PhoneCall,
  ShieldCheck,
  Star,
  Trash2,
  Zap,
} from "lucide-react";
import { FAQS, FEATURES, FOOTER_LINKS, HOW_IT_WORKS, TESTIMONIALS, TRUST_POINTS } from "./data";
import { useScrollReveal } from "./hooks";
import { WhatsAppIcon } from "./icons";
import type { Feature } from "./types";

const FEATURE_ICONS: Record<Feature["icon"], React.ReactNode> = {
  location: <MapPin className="h-5 w-5" />,
  mic: <Mic className="h-5 w-5" />,
  gallery: <GalleryHorizontalEnd className="h-5 w-5" />,
  trash: <Trash2 className="h-5 w-5" />,
  call: <PhoneCall className="h-5 w-5" />,
  ghost: <Ghost className="h-5 w-5" />,
};

function startFlow() {
  window.dispatchEvent(new CustomEvent("whatspy:start"));
  document.getElementById("flow-start")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ─── Scroll-triggered wrapper ────────────────────────────────── */
function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>({
    threshold: 0.08,
    rootMargin: "0px 0px -30px 0px",
  });
  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ─── Animated section divider ────────────────────────────────── */
function SectionDivider({ variant = "green" }: { variant?: "green" | "red" | "blue" }) {
  const colors = {
    green: "from-transparent via-primary/40 to-transparent",
    red: "from-transparent via-destructive/30 to-transparent",
    blue: "from-transparent via-[oklch(0.55_0.14_200/0.3)] to-transparent",
  };
  return (
    <div className="mx-auto mt-16 w-full max-w-5xl px-4 sm:px-6">
      <div className={`h-px bg-gradient-to-r ${colors[variant]}`} />
    </div>
  );
}

/* ─── Floating gradient orb ───────────────────────────────────── */
function FloatingOrb({
  className,
  color = "oklch(0.75 0.19 150 / 0.12)",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <div
      className={`pointer-events-none absolute rounded-full blur-[100px] ${className || ""}`}
      style={{ background: `radial-gradient(circle, ${color}, transparent 70%)` }}
    />
  );
}

/* ─── SectionHeading ──────────────────────────────────────────── */
export function SectionHeading({
  kicker,
  title,
  sub,
}: {
  kicker: string;
  title: React.ReactNode;
  sub?: string;
}) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <span className="chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase">
        {kicker}
      </span>
      <h2 className="mt-4 text-balance text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
        {title}
      </h2>
      {sub && (
        <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          {sub}
        </p>
      )}
    </Reveal>
  );
}

/* ─── ActivityToast — floating social proof ───────────────────── */
const ACTIVITIES = [
  { city: "São Paulo, SP", action: "acabou de desbloquear 3 conversas", emoji: "🔓" },
  { city: "Rio de Janeiro, RJ", action: "recuperou 12 mensagens apagadas", emoji: "💬" },
  { city: "Belo Horizonte, MG", action: "viu a localização em tempo real", emoji: "📍" },
  { city: "Salvador, BA", action: "desbloqueou áudios e fotos", emoji: "🎧" },
  { city: "Curitiba, PR", action: "encontrou 5 contatos suspeitos", emoji: "🔍" },
  { city: "Fortaleza, CE", action: "recebeu o relatório completo", emoji: "📋" },
  { city: "Brasília, DF", action: "descobriu a verdade em 2 minutos", emoji: "⚡" },
  { city: "Manaus, AM", action: "ativou o monitoramento anônimo", emoji: "🛡️" },
  { city: "Porto Alegre, RS", action: "desbloqueou 28 mídias excluídas", emoji: "📸" },
  { city: "Recife, PE", action: "acabou de instalar o aplicativo", emoji: "📱" },
];

export function ActivityToast() {
  const [activity, setActivity] = useState(ACTIVITIES[0]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const cycle = () => {
      setActivity(ACTIVITIES[Math.floor(Math.random() * ACTIVITIES.length)]);
      setShow(true);
      setTimeout(() => setShow(false), 5000);
    };

    // first toast after 4s
    const first = setTimeout(cycle, 4000);
    // then every 12-18s
    const interval = setInterval(cycle, 12000 + Math.random() * 6000);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, []);

  return (
    <div
      className={`fixed bottom-6 left-4 z-[60] max-w-xs transition-all duration-500 sm:bottom-8 sm:left-8 ${
        show
          ? "translate-y-0 opacity-100 scale-100"
          : "translate-y-4 opacity-0 scale-95 pointer-events-none"
      }`}
    >
      <div className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-[oklch(0.12_0.03_155/0.92)] px-4 py-3 shadow-[0_12px_40px_oklch(0_0_0/0.5),0_0_20px_var(--whatsapp-glow)] backdrop-blur-xl">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-lg">
          {activity.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold text-foreground">{activity.city}</p>
          <p className="truncate text-[11px] text-muted-foreground">{activity.action}</p>
        </div>
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/60 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
        </span>
      </div>
    </div>
  );
}

/* ─── Navbar ──────────────────────────────────────────────────── */
export function SiteNavbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border/50 bg-[oklch(0.10_0.02_160/0.85)] shadow-[0_8px_30px_oklch(0_0_0/0.35)] backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2.5"
          aria-label="Whatspy.ai — voltar ao topo"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[oklch(0.28_0.09_150)] shadow-[0_0_20px_var(--whatsapp-glow)]">
            <WhatsAppIcon className="h-5 w-5 text-primary" />
          </span>
          <span className="text-[13px] font-bold tracking-[0.3em] text-foreground">
            WHAT<span className="text-primary">SPY.AI</span>
          </span>
        </button>

        <nav className="hidden items-center gap-6 text-[13px] font-medium text-muted-foreground md:flex">
          {FOOTER_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={startFlow}
          className="btn-whatsapp inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-bold"
        >
          <Lock className="h-3.5 w-3.5" />
          Espionar Agora
        </button>
      </div>
    </header>
  );
}

/* ─── Count-up hook ───────────────────────────────────────────── */
function useCountUp(target: number, duration = 1200) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || started.current) return;
        started.current = true;
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setValue(Math.round(target * eased * 100) / 100);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [target, duration]);

  return { ref, value };
}

/* ─── TrustStrip ──────────────────────────────────────────────── */
function TrustStat({ value, label, delay }: { value: string; label: string; delay: number }) {
  const isMi = value.includes("mi");
  const isPercent = value.endsWith("%");
  const isRating = value.includes("/");
  const raw = parseInt(value.replace(/\D/g, ""), 10) || 0;
  const target = isMi ? raw * 100000 : isPercent ? raw / 10 : raw;
  const { ref, value: count } = useCountUp(target, 1300);

  const formatted = isRating
    ? value
    : isMi
      ? `+${(count / 1000000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`
      : isPercent
        ? `${count.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`
        : value.startsWith("+")
          ? `+${count.toLocaleString("pt-BR")}`
          : count.toLocaleString("pt-BR");

  return (
    <div
      className="animate-soft-rise flex flex-col items-center gap-1 text-center"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span
        ref={ref}
        className="tabular num-emphasis text-2xl font-extrabold text-gradient-primary sm:text-3xl"
      >
        {formatted}
      </span>
      <span className="text-[11px] font-medium text-muted-foreground sm:text-xs">{label}</span>
    </div>
  );
}

export function TrustStrip() {
  return (
    <Reveal>
      <section className="mx-auto mt-16 w-full max-w-4xl px-4 sm:px-6">
        <div className="glow-card rounded-2xl px-6 py-8 sm:px-10">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {TRUST_POINTS.map((t, i) => (
              <TrustStat key={t.label} value={t.value} label={t.label} delay={i * 120} />
            ))}
          </div>
        </div>
      </section>
    </Reveal>
  );
}

/* ─── HowItWorks ──────────────────────────────────────────────── */
export function HowItWorks() {
  return (
    <>
      <SectionDivider variant="green" />
      <section
        id="como-funciona"
        className="relative mx-auto mt-16 w-full max-w-5xl scroll-mt-24 px-4 sm:px-6"
      >
        <FloatingOrb className="-top-20 left-0 h-80 w-80" color="oklch(0.75 0.19 150 / 0.08)" />
        <FloatingOrb className="-bottom-20 right-0 h-64 w-64" color="oklch(0.55 0.14 200 / 0.06)" />

        <SectionHeading
          kicker="Como funciona"
          title={
            <>
              Do número ao resultado em <span className="text-gradient-primary">3 passos</span>
            </>
          }
          sub="Sem instalar nada no celular do alvo, sem senha e sem deixar rastros."
        />

        <div className="relative mt-10 grid gap-4 sm:grid-cols-3">
          {HOW_IT_WORKS.map((s, i) => (
            <Reveal key={s.title} delay={i * 100}>
              <div className="glow-card group relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:border-primary/30">
                <div className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full bg-primary/5 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                <span className="tabular absolute -top-3 right-4 text-[64px] font-black leading-none text-primary/10">
                  {i + 1}
                </span>
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-[oklch(0.3_0.1_150)] text-primary shadow-[0_0_20px_var(--whatsapp-glow),inset_0_1px_0_oklch(1_0_0/0.15)] transition-transform duration-300 group-hover:scale-110">
                  {i === 0 ? (
                    <Zap className="h-5 w-5" />
                  ) : i === 1 ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <ArrowRight className="h-5 w-5" />
                  )}
                </span>
                <h3 className="relative mt-4 text-[15px] font-bold text-foreground">{s.title}</h3>
                <p className="relative mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {s.desc}
                </p>
                <div className="divider-glow relative mt-5" />
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}

/* ─── Features ────────────────────────────────────────────────── */
export function Features() {
  return (
    <>
      <SectionDivider variant="blue" />
      <section
        id="recursos"
        className="relative mx-auto mt-16 w-full max-w-5xl scroll-mt-24 px-4 sm:px-6"
      >
        <FloatingOrb className="-top-16 right-0 h-72 w-72" color="oklch(0.55 0.14 200 / 0.07)" />

        <SectionHeading
          kicker="Recursos"
          title={
            <>
              Tudo o que você precisa para{" "}
              <span className="text-gradient-primary">saber a verdade</span>
            </>
          }
          sub="Uma plataforma completa de monitoramento, pensada para ser simples e indetectável."
        />

        <div className="relative mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 80}>
              <div className="glow-card group relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:border-primary/30">
                <div className="pointer-events-none absolute -left-6 -top-6 h-32 w-32 rounded-full bg-primary/5 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary shadow-[0_0_20px_var(--whatsapp-glow)] transition-all duration-300 group-hover:scale-110 group-hover:shadow-[0_0_30px_var(--whatsapp-glow)]">
                  {FEATURE_ICONS[f.icon]}
                </span>
                <h3 className="relative mt-4 text-[15px] font-bold text-foreground">{f.title}</h3>
                <p className="relative mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  {f.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}

/* ─── Stars ───────────────────────────────────────────────────── */
function Stars({ count }: { count: number }) {
  return (
    <span className="flex items-center gap-0.5 text-primary" aria-label={`${count} de 5 estrelas`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-3.5 w-3.5 ${i < count ? "fill-current" : "opacity-25"}`} />
      ))}
    </span>
  );
}

/* ─── Testimonials ────────────────────────────────────────────── */
export function Testimonials() {
  return (
    <>
      <SectionDivider variant="green" />
      <section
        id="depoimentos"
        className="relative mx-auto mt-16 w-full max-w-5xl scroll-mt-24 px-4 sm:px-6"
      >
        <FloatingOrb
          className="left-1/2 top-0 h-64 w-64 -translate-x-1/2"
          color="oklch(0.75 0.19 150 / 0.06)"
        />

        <SectionHeading
          kicker="Depoimentos"
          title={
            <>
              Quem usou, <span className="text-gradient-primary">recomenda</span>
            </>
          }
          sub="Histórias reais de quem encontrou as respostas que procurava."
        />

        <div className="relative mt-10 grid gap-4 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 100}>
              <figure className="glow-card group flex flex-col rounded-2xl p-6 text-left transition-all duration-300 hover:border-primary/30">
                <Stars count={t.stars} />
                <blockquote className="mt-3 flex-1 text-[13.5px] leading-relaxed text-muted-foreground">
                  &ldquo;{t.text}&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-border/40 pt-4">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full text-[13px] font-bold text-white shadow-inner transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundColor: t.accent }}
                  >
                    {t.initials}
                  </span>
                  <div>
                    <p className="text-[13.5px] font-bold text-foreground">{t.name}</p>
                    <p className="text-[11px] text-muted-foreground">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}

/* ─── FAQ ─────────────────────────────────────────────────────── */
export function Faq() {
  return (
    <>
      <SectionDivider variant="red" />
      <section id="faq" className="mx-auto mt-16 w-full max-w-3xl scroll-mt-24 px-4 sm:px-6">
        <SectionHeading
          kicker="Dúvidas frequentes"
          title={
            <>
              Perguntas <span className="text-gradient-primary">frequentes</span>
            </>
          }
          sub="Tudo o que você precisa saber antes de começar."
        />

        <Reveal delay={100}>
          <Accordion type="single" collapsible className="glow-card mt-10 rounded-2xl px-5 sm:px-7">
            {FAQS.map((f, i) => (
              <AccordionItem key={f.q} value={`faq-${i}`} className="border-border/40">
                <AccordionTrigger className="text-left text-[14px] font-semibold text-foreground hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-[13px] leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </section>
    </>
  );
}

/* ─── FinalCta ────────────────────────────────────────────────── */
export function FinalCta() {
  return (
    <>
      <SectionDivider variant="green" />
      <section className="mx-auto mt-16 w-full max-w-4xl px-4 sm:px-6">
        <Reveal>
          <div className="glow-card relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12">
            {/* Decorative orbs */}
            <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-[100px]" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-primary/15 blur-[100px]" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[oklch(0.55_0.14_200/0.1)] blur-[80px]" />

            <div className="relative">
              <span className="chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase">
                <ShieldCheck className="h-3.5 w-3.5" />
                Teste grátis · sem risco
              </span>
              <h2 className="mx-auto mt-4 max-w-xl text-balance text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                A verdade está a <span className="text-gradient-primary">2 minutos</span> de
                distância
              </h2>
              <p className="mx-auto mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
                Descubra agora o que acontece quando você não está por perto.
              </p>
              <button
                type="button"
                onClick={startFlow}
                className="btn-whatsapp mt-7 inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-bold"
              >
                <Lock className="h-4 w-4" />
                Espionar Agora
                <ArrowRight className="h-5 w-5" />
              </button>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-muted-foreground/80">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" /> 100% anônimo
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-primary" /> Resultados em minutos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-primary" /> Sem senha
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

/* ─── Footer ──────────────────────────────────────────────────── */
export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border/40 bg-[oklch(0.08_0.02_160/0.6)]">
      <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[oklch(0.28_0.09_150)] shadow-[0_0_20px_var(--whatsapp-glow)]">
                <WhatsAppIcon className="h-5 w-5 text-primary" />
              </span>
              <span className="text-[13px] font-bold tracking-[0.3em] text-foreground">
                WHAT<span className="text-primary">SPY.AI</span>
              </span>
            </div>
            <p className="mt-4 text-[12.5px] leading-relaxed text-muted-foreground">
              Monitoramento avançado de WhatsApp. Discreto, rápido e 100% anônimo.
            </p>
            <div className="mt-4 flex items-center gap-2 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Conexão criptografada de ponta a ponta
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-foreground uppercase">
              Navegação
            </p>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-foreground uppercase">
              Pagamento
            </p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-muted-foreground">
              <li>Pix · QR Code e Copia e Cola</li>
              <li>Liberação automática e imediata</li>
              <li>Assinatura mensal sem fidelidade</li>
              <li>Cancele quando quiser</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border/40 pt-6">
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground/70">
            © {new Date().getFullYear()} Whatspy.ai — Todos os direitos reservados.
            <br />O uso indevido desta ferramenta é de responsabilidade do usuário. Respeite a
            privacidade e a legislação vigente.
          </p>
        </div>
      </div>
    </footer>
  );
}
