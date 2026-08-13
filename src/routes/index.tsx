import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronRight, Menu, QrCode, ShoppingBag, Store, UtensilsCrossed, Palette, MessageCircle, BarChart3, X, Zap, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { usePlans } from "@/lib/hooks";
import { formatBRL } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cardápio Digital — Seu cardápio online em poucos minutos" },
      {
        name: "description",
        content:
          "Crie seu cardápio digital completo: monte seu cardápio, receba pedidos pelo WhatsApp, gere QR Code e divulgue seu negócio através de um único link.",
      },
      { property: "og:title", content: "Cardápio Digital — Seu cardápio online em poucos minutos" },
      { property: "og:description", content: "Monte seu cardápio, receba pedidos e divulgue seu negócio através de um único link." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Store, title: "Cardápio digital", text: "Monte seu cardápio em minutos, sem conhecimento técnico. Categorias, produtos, fotos e preços." },
  { icon: MessageCircle, title: "Pedidos no WhatsApp", text: "Cada pedido chega organizado direto no seu WhatsApp. Simples, rápido e sem taxas por pedido." },
  { icon: QrCode, title: "QR Code exclusivo", text: "Seu link personalizado com QR Code pronto para imprimir e colar na mesa ou no balcão." },
  { icon: Palette, title: "Personalização total", text: "Cores, fontes, tema claro ou escuro. Seu cardápio com a cara do seu negócio." },
  { icon: UtensilsCrossed, title: "Produtos completos", text: "Variações, adicionais, combos, promoções e sabores. Até pizza com 2 sabores funciona." },
  { icon: BarChart3, title: "Relatórios", text: "Acompanhe pedidos, faturamento, ticket médio e os produtos mais vendidos." },
];

const HOW = [
  { n: "01", title: "Crie sua conta", text: "Cadastro gratuito em segundos. Sem cartão de crédito." },
  { n: "02", title: "Monte seu cardápio", text: "Assistente guiado: nome, logo, fotos, produtos, preços e horários." },
  { n: "03", title: "Divulgue seu link", text: "Compartilhe o QR Code ou o link personalizado. Seus clientes pedem pelo WhatsApp." },
];

const FAQS = [
  { q: "Preciso saber programar para montar meu cardápio?", a: "Não. O editor é visual e guiado: você clica, arrasta e publica. Se consegue usar WhatsApp, consegue montar seu cardápio." },
  { q: "Como recebo os pedidos?", a: "Cada pedido enviado pelo cliente chega formatado e organizado no seu WhatsApp, com produtos, adicionais, endereço e forma de pagamento." },
  { q: "Funciona para pizzaria com sabores e bordas?", a: "Sim. Você cria variações como tamanho, sabor (com limite de até 2 sabores), borda recheada e adicionais com preço próprio." },
  { q: "Posso alterar meu link personalizado?", a: "Sim, a qualquer momento, desde que o novo link esteja disponível. Seu QR Code é atualizado automaticamente." },
  { q: "O plano grátis tem limite de produtos?", a: "O plano grátis inclui até 15 produtos. Planos pagos liberam produtos ilimitados e recursos avançados." },
];

function Landing() {
  const { data: plans } = usePlans();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            Cardápio<span className="text-primary">Digital</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#como-funciona" className="hover:text-foreground">Como funciona</a>
            <a href="#recursos" className="hover:text-foreground">Recursos</a>
            <a href="#planos" className="hover:text-foreground">Planos</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
            <Link to="/demo" className="hover:text-foreground">Ver demonstração</Link>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <Link to="/login" className="text-sm font-semibold hover:text-primary">Entrar</Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm transition hover:brightness-110"
            >
              Criar meu cardápio
            </Link>
          </div>
          <button className="md:hidden" onClick={() => setMobileOpen((v) => !v)} aria-label="Menu">
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        {mobileOpen && (
          <nav className="border-t bg-background px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium">
              <a href="#como-funciona" onClick={() => setMobileOpen(false)} className="py-1">Como funciona</a>
              <a href="#recursos" onClick={() => setMobileOpen(false)} className="py-1">Recursos</a>
              <a href="#planos" onClick={() => setMobileOpen(false)} className="py-1">Planos</a>
              <a href="#faq" onClick={() => setMobileOpen(false)} className="py-1">FAQ</a>
              <Link to="/demo" onClick={() => setMobileOpen(false)} className="py-1">Ver demonstração</Link>
              <div className="mt-2 flex gap-3">
                <Link to="/login" className="flex-1 rounded-full border px-4 py-2.5 text-center font-semibold">Entrar</Link>
                <Link to="/signup" className="flex-1 rounded-full bg-primary px-4 py-2.5 text-center font-bold text-primary-foreground">Criar meu cardápio</Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,color-mix(in_oklab,var(--color-primary)_18%,transparent),transparent)]" />
          <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-16 md:grid-cols-2 md:items-center md:pt-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs font-semibold text-primary shadow-sm">
                <Zap className="h-3.5 w-3.5" /> Sem taxa por pedido · Comece grátis
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
                Seu cardápio digital completo em{" "}
                <span className="text-primary">poucos minutos</span>
              </h1>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted-foreground">
                Monte seu cardápio, receba pedidos e divulgue seu negócio através de um único link.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition hover:brightness-110"
                >
                  Criar meu cardápio <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  to="/demo"
                  className="inline-flex items-center gap-2 rounded-full border bg-card px-7 py-3.5 text-base font-bold shadow-sm transition hover:bg-accent"
                >
                  Ver demonstração
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                {["Sem cartão de crédito", "Link personalizado", "QR Code incluso"].map((f) => (
                  <span key={f} className="inline-flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-primary" /> {f}
                  </span>
                ))}
              </div>
            </div>

            {/* Mockup do cardápio */}
            <div className="relative mx-auto w-full max-w-sm">
              <div className="absolute -inset-6 rounded-[2.5rem] bg-primary/10 blur-3xl" />
              <div className="relative overflow-hidden rounded-[2rem] border bg-card shadow-2xl">
                <div className="h-28 bg-gradient-to-r from-primary to-secondary opacity-90" />
                <div className="px-5 pb-5">
                  <div className="-mt-10 flex items-end gap-3">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-card bg-muted text-3xl">🍕</div>
                    <div className="pb-1">
                      <p className="font-extrabold">Pizzaria Demo</p>
                      <p className="text-xs text-muted-foreground">A melhor pizza artesanal da cidade 🍕</p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                    {["🍕 Pizzas", "🍔 Lanches", "🍟 Porções", "🥤 Bebidas"].map((c) => (
                      <span key={c} className="shrink-0 rounded-full bg-muted px-3 py-1.5 text-xs font-semibold">{c}</span>
                    ))}
                  </div>
                  <div className="mt-3 space-y-2">
                    {[
                      { n: "Pizza Calabresa", p: "R$ 49,90", tag: "Mais pedida" },
                      { n: "X-Bacon", p: "R$ 29,90", tag: "Destaque" },
                      { n: "Batata Especial", p: "R$ 24,90" },
                    ].map((p) => (
                      <div key={p.n} className="flex items-center justify-between rounded-xl border bg-background px-4 py-3">
                        <div>
                          <p className="text-sm font-bold">{p.n}</p>
                          {p.tag && <span className="text-[10px] font-bold uppercase tracking-wide text-primary">{p.tag}</span>}
                        </div>
                        <span className="text-sm font-extrabold text-primary">{p.p}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">
                    <span className="inline-flex items-center gap-2"><ShoppingBag className="h-4 w-4" /> Pedir agora</span>
                    <span>2 itens · R$ 79,80</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* COMO FUNCIONA */}
        <section id="como-funciona" className="border-y bg-muted/40 py-20">
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-center text-sm font-bold uppercase tracking-widest text-primary">Como funciona</p>
            <h2 className="mt-3 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
              Do zero ao primeiro pedido em 3 passos
            </h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {HOW.map((s) => (
                <div key={s.n} className="rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1">
                  <span className="text-4xl font-extrabold text-primary/20">{s.n}</span>
                  <h3 className="mt-3 text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RECURSOS */}
        <section id="recursos" className="py-20">
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-center text-sm font-bold uppercase tracking-widest text-primary">Recursos</p>
            <h2 className="mt-3 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
              Tudo que seu negócio precisa
            </h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 flex justify-center">
              <Link
                to="/demo"
                className="inline-flex items-center gap-2 rounded-full border bg-card px-6 py-3 text-sm font-bold shadow-sm transition hover:bg-accent"
              >
                Explorar a demonstração <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* PLANOS */}
        <section id="planos" className="border-y bg-muted/40 py-20">
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-center text-sm font-bold uppercase tracking-widest text-primary">Planos</p>
            <h2 className="mt-3 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
              Escolha o plano ideal
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
              Comece grátis e evolua quando seu negócio crescer. Sem fidelidade.
            </p>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {(plans ?? []).map((plan) => (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl border bg-card p-6 shadow-sm ${plan.slug === "pro" ? "border-primary ring-2 ring-primary/20" : ""}`}
                >
                  {plan.slug === "pro" && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-bold text-primary-foreground">
                      Mais popular
                    </span>
                  )}
                  <h3 className="text-lg font-bold">{plan.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
                  <p className="mt-4">
                    <span className="text-4xl font-extrabold tracking-tight">{plan.price === 0 ? "R$ 0" : formatBRL(plan.price)}</span>
                    {plan.price > 0 && <span className="text-sm text-muted-foreground">/mês</span>}
                  </p>
                  <ul className="mt-6 space-y-2.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/signup"
                    className={`mt-7 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-bold transition hover:brightness-110 ${
                      plan.slug === "pro" ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : "border bg-background"
                    }`}
                  >
                    Começar agora
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-20">
          <div className="mx-auto max-w-3xl px-4">
            <p className="text-center text-sm font-bold uppercase tracking-widest text-primary">FAQ</p>
            <h2 className="mt-3 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Perguntas frequentes</h2>
            <div className="mt-10 space-y-3">
              {FAQS.map((f) => (
                <FaqItem key={f.q} q={f.q} a={f.a} />
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="pb-20">
          <div className="mx-auto max-w-6xl px-4">
            <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_80%_at_50%_120%,oklch(1_0_0/0.25),transparent)]" />
              <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
                Seu cardápio no ar em minutos
              </h2>
              <p className="relative mx-auto mt-3 max-w-lg text-primary-foreground/85">
                Junte-se a centenas de estabelecimentos que já vendem mais com um cardápio digital profissional.
              </p>
              <Link
                to="/signup"
                className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-foreground px-8 py-4 text-base font-extrabold text-background transition hover:scale-[1.02]"
              >
                Criar meu cardápio grátis <ArrowRight className="h-5 w-5" />
              </Link>
              <p className="relative mt-4 inline-flex items-center gap-1.5 text-xs text-primary-foreground/75">
                <ShieldCheck className="h-4 w-4" /> Sem cartão de crédito · Cancele quando quiser
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <UtensilsCrossed className="h-4 w-4" />
            </span>
            Cardápio<span className="text-primary">Digital</span>
          </Link>
          <div className="flex items-center gap-5 text-sm text-muted-foreground">
            <Link to="/demo" className="hover:text-foreground">Demonstração</Link>
            <Link to="/login" className="hover:text-foreground">Entrar</Link>
            <Link to="/signup" className="hover:text-foreground">Criar conta</Link>
          </div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Cardápio Digital</p>
        </div>
      </footer>
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
        {q}
        <ChevronRight className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-90" : ""}`} />
      </button>
      {open && <p className="border-t px-5 py-4 text-sm leading-relaxed text-muted-foreground">{a}</p>}
    </div>
  );
}