import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ShoppingBag, DollarSign, Receipt, Package, ArrowRight, ClipboardList, UtensilsCrossed, Timer } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell, PieChart, Pie } from "recharts";
import { useCurrentEstablishment } from "@/components/dashboard-layout";
import { useEstablishment, useOrders } from "@/lib/hooks";
import { formatBRL, relativeTime, ORDER_STATUS } from "@/lib/format";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

const COLORS = ["#4f46e5", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#06b6d4"];

function DashboardHome() {
  const { estId } = useCurrentEstablishment();
  const { data: est } = useEstablishment(estId);
  const { data: orders } = useOrders(estId);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const valid = (orders ?? []).filter((o) => o.status !== "canceled");
    const todayOrders = valid.filter((o) => new Date(o.created_at) >= today);
    const revenue = todayOrders.reduce((s, o) => s + o.total, 0);
    const items = todayOrders.reduce((s, o) => s + o.items.reduce((x, i) => x + i.quantity, 0), 0);
    const avgTicket = todayOrders.length ? revenue / todayOrders.length : 0;

    // Vendas por dia (últimos 7 dias)
    const byDay: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      byDay[d.toLocaleDateString("pt-BR", { weekday: "short" })] = 0;
    }
    // Vendas por semana (últimas 4)
    const byWeek: Record<string, number> = {};
    for (let i = 3; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i * 7);
      byWeek[`Semana ${4 - i}`] = 0;
    }
    // Vendas por mês (últimos 6)
    const byMonth: Record<string, number> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      byMonth[d.toLocaleDateString("pt-BR", { month: "short" })] = 0;
    }
    const byHour: Record<number, number> = {};
    const productCount: Record<string, { name: string; count: number; revenue: number }> = {};
    const categoryCount: Record<string, number> = {};

    for (const o of valid) {
      const date = new Date(o.created_at);
      byDay[date.toLocaleDateString("pt-BR", { weekday: "short" })] += o.total;
      const weekIdx = Math.min(3, Math.floor((Date.now() - date.getTime()) / (7 * 86400000)));
      byWeek[`Semana ${4 - weekIdx}`] += o.total;
      byMonth[date.toLocaleDateString("pt-BR", { month: "short" })] += o.total;
      byHour[date.getHours()] = (byHour[date.getHours()] ?? 0) + o.total;
      for (const item of o.items) {
        productCount[item.ref_id] = {
          name: item.name,
          count: (productCount[item.ref_id]?.count ?? 0) + item.quantity,
          revenue: (productCount[item.ref_id]?.revenue ?? 0) + item.total,
        };
        categoryCount[item.type === "combo" ? "Combos" : "Produtos"] =
          (categoryCount[item.type === "combo" ? "Combos" : "Produtos"] ?? 0) + item.quantity;
      }
    }

    const topProducts = Object.values(productCount)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((p) => ({ name: p.name.length > 18 ? `${p.name.slice(0, 18)}…` : p.name, count: p.count }));

    return {
      todayOrders,
      revenue,
      items,
      avgTicket,
      byDay: Object.entries(byDay).map(([name, value]) => ({ name, value })),
      byWeek: Object.entries(byWeek).map(([name, value]) => ({ name, value })),
      byMonth: Object.entries(byMonth).map(([name, value]) => ({ name, value })),
      byHour: Object.entries(byHour)
        .map(([h, value]) => ({ name: `${h}h`, value }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      topProducts,
      categoryCount: Object.entries(categoryCount).map(([name, value]) => ({ name, value })),
    };
  }, [orders]);

  const newOrders = (orders ?? []).filter((o) => o.status === "new");

  if (!est) return <div className="skeleton h-40 w-full rounded-2xl" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Visão geral</h1>
          <p className="text-sm text-muted-foreground">
            {est.name} · {est.status === "active" ? "Cardápio publicado" : "Rascunho"}
          </p>
        </div>
        <Link
          to={`/${est.slug}`}
          target="_blank"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:brightness-110"
        >
          Ver cardápio público <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {newOrders.length > 0 && (
        <Link
          to="/dashboard/orders"
          className="flex items-center gap-3 rounded-2xl border border-yellow-500/40 bg-yellow-500/10 px-5 py-4 transition hover:bg-yellow-500/15"
        >
          <span className="relative flex h-3 w-3 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-500 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-yellow-500" />
          </span>
          <div className="flex-1">
            <p className="text-sm font-bold">Você tem {newOrders.length} novo{newOrders.length > 1 ? "s" : ""} pedido{newOrders.length > 1 ? "s" : ""}</p>
            <p className="text-xs text-muted-foreground">Toque para acompanhar</p>
          </div>
          <ArrowRight className="h-5 w-5" />
        </Link>
      )}

      {/* Estatísticas de hoje */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={ShoppingBag} label="Pedidos hoje" value={String(stats.todayOrders.length)} accent="text-blue-600 bg-blue-500/10" />
        <StatCard icon={DollarSign} label="Faturamento hoje" value={formatBRL(stats.revenue)} accent="text-green-600 bg-green-500/10" />
        <StatCard icon={Receipt} label="Ticket médio" value={formatBRL(stats.avgTicket)} accent="text-violet-600 bg-violet-500/10" />
        <StatCard icon={Package} label="Produtos vendidos" value={String(stats.items)} accent="text-orange-600 bg-orange-500/10" />
      </div>

      {/* Vendas */}
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Vendas por dia" subtitle="Últimos 7 dias">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={stats.byDay}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)", fontSize: 12 }} />
              <Area type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={2.5} fill="url(#grad)" name="Vendas" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Horários de maior movimento" subtitle="Faturamento por hora do dia">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.byHour}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} interval={1} />
              <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)", fontSize: 12 }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} name="Vendas">
                {stats.byHour.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Produtos mais vendidos" subtitle="Por quantidade" className="lg:col-span-2">
          <div className="space-y-3">
            {stats.topProducts.length === 0 && <EmptyRow text="Nenhum produto vendido ainda" />}
            {stats.topProducts.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.name}</span>
                <span className="text-xs font-bold text-muted-foreground">{p.count}x</span>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Por categoria" subtitle="Quantidade vendida">
          {stats.categoryCount.length === 0 ? (
            <EmptyRow text="Sem dados ainda" />
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={stats.categoryCount} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={3}>
                  {stats.categoryCount.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Vendas por semana" subtitle="Últimas 4 semanas">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.byWeek}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)", fontSize: 12 }} />
              <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} name="Vendas" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Vendas por mês" subtitle="Últimos 6 meses">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.byMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)", fontSize: 12 }} />
              <Bar dataKey="value" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Vendas" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Últimos pedidos */}
      <ChartCard title="Últimos pedidos" subtitle="Acompanhe em tempo real">
        {(orders ?? []).length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <ClipboardList className="h-10 w-10 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-semibold">Nenhum pedido ainda</p>
            <p className="mt-1 max-w-xs text-xs text-muted-foreground">
              Compartilhe seu link{" "}
              <Link to={`/${est.slug}`} target="_blank" className="font-bold text-primary underline">
                seusite.com.br/{est.slug}
              </Link>{" "}
              para receber o primeiro pedido.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {(orders ?? []).slice(0, 5).map((o) => (
              <Link key={o.id} to="/dashboard/orders" className="flex items-center gap-3 py-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Receipt className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">
                    #{o.number} · {o.customer.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{relativeTime(o.created_at)}</p>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ORDER_STATUS[o.status].color}`}>
                  {ORDER_STATUS[o.status].label}
                </span>
                <span className="text-sm font-extrabold">{formatBRL(o.total)}</span>
              </Link>
            ))}
          </div>
        )}
      </ChartCard>

      <div className="flex items-center gap-3 rounded-2xl border bg-card px-5 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Timer className="h-5 w-5" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-bold">Falta pouco para seu cardápio ficar completo</p>
          <p className="text-xs text-muted-foreground">
            {!est.logo && "• Adicione sua logo  "}
            {!est.cover && "• Adicione uma imagem de capa  "}
            {(!est.logo || !est.cover) && "no cardápio (Configurações)"}
            {(est.logo || est.cover) && "Tudo pronto! Compartilhe seu link e receba pedidos."}
          </p>
        </div>
        <Link to="/dashboard/settings" className="shrink-0 rounded-full border px-4 py-2 text-xs font-bold hover:bg-accent">
          Configurar
        </Link>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }: { icon: typeof ShoppingBag; label: string; value: string; accent: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-xl font-extrabold tracking-tight">{value}</p>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

function ChartCard({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border bg-card p-5 shadow-sm ${className}`}>
      <h3 className="text-sm font-bold">{title}</h3>
      {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function EmptyRow({ text }: { text: string }) {
  return <p className="py-8 text-center text-sm text-muted-foreground">{text}</p>;
}