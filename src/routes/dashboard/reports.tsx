import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CalendarRange, TrendingUp, Package, Clock } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { useCurrentEstablishment } from "@/components/dashboard-layout";
import { useOrders } from "@/lib/hooks";
import { formatBRL } from "@/lib/format";

export const Route = createFileRoute("/dashboard/reports")({
  component: ReportsPage,
});

const RANGES = [
  { key: "7d", label: "Últimos 7 dias" },
  { key: "30d", label: "Últimos 30 dias" },
  { key: "90d", label: "Últimos 90 dias" },
] as const;

function ReportsPage() {
  const { estId } = useCurrentEstablishment();
  const { data: orders } = useOrders(estId);
  const [range, setRange] = useState<(typeof RANGES)[number]["key"]>("30d");

  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;

  const report = useMemo(() => {
    const since = new Date();
    since.setDate(since.getDate() - days);
    const valid = (orders ?? []).filter((o) => o.status !== "canceled" && new Date(o.created_at) >= since);

    const revenue = valid.reduce((s, o) => s + o.total, 0);
    const items = valid.reduce((s, o) => s + o.items.reduce((x, i) => x + i.quantity, 0), 0);
    const avgTicket = valid.length ? revenue / valid.length : 0;
    const avgItems = valid.length ? items / valid.length : 0;

    const byDay: Record<string, number> = {};
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
      byDay[key] = 0;
    }
    const byHour: Record<number, number> = {};
    const productCount: Record<string, { name: string; count: number; revenue: number }> = {};

    for (const o of valid) {
      const d = new Date(o.created_at);
      byDay[d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })] += o.total;
      byHour[d.getHours()] = (byHour[d.getHours()] ?? 0) + 1;
      for (const item of o.items) {
        productCount[item.ref_id] = {
          name: item.name,
          count: (productCount[item.ref_id]?.count ?? 0) + item.quantity,
          revenue: (productCount[item.ref_id]?.revenue ?? 0) + item.total,
        };
      }
    }

    const top = Object.values(productCount).sort((a, b) => b.count - a.count).slice(0, 10);
    const maxHour = Object.entries(byHour).sort((a, b) => b[1] - a[1])[0];

    return {
      revenue,
      items,
      avgTicket,
      avgItems,
      ordersCount: valid.length,
      byDay: Object.entries(byDay).map(([name, value]) => ({ name, value })),
      byHour: Object.entries(byHour).map(([h, value]) => ({ name: `${h}h`, value })).sort((a, b) => a.name.localeCompare(b.name)),
      top,
      peakHour: maxHour ? `${maxHour[0]}h` : "—",
      peakHourCount: maxHour ? maxHour[1] : 0,
    };
  }, [orders, days]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Relatórios</h1>
          <p className="text-sm text-muted-foreground">Análise de vendas do período</p>
        </div>
        <div className="flex gap-1.5 rounded-full border bg-card p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${range === r.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <MiniStat icon={TrendingUp} label="Faturamento" value={formatBRL(report.revenue)} />
        <MiniStat icon={CalendarRange} label="Pedidos" value={String(report.ordersCount)} />
        <MiniStat icon={Package} label="Itens vendidos" value={String(report.items)} />
        <MiniStat icon={TrendingUp} label="Ticket médio" value={formatBRL(report.avgTicket)} />
        <MiniStat icon={Clock} label="Horário de pico" value={`${report.peakHour} (${report.peakHourCount})`} />
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <h3 className="text-sm font-bold">Faturamento diário</h3>
        <p className="text-xs text-muted-foreground">Últimos {days} dias</p>
        <div className="mt-4">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={report.byDay}>
              <defs>
                <linearGradient id="rgrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} interval={Math.ceil(days / 12)} />
              <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} width={44} />
              <Tooltip formatter={(v: number) => formatBRL(v)} contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)", fontSize: 12 }} />
              <Area type="monotone" dataKey="value" stroke="#4f46e5" strokeWidth={2.5} fill="url(#rgrad)" name="Vendas" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-bold">Pedidos por hora</h3>
          <p className="text-xs text-muted-foreground">Quando seus clientes pedem</p>
          <div className="mt-4">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={report.byHour}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} interval={1} />
                <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)", fontSize: 12 }} />
                <Bar dataKey="value" fill="#f59e0b" radius={[6, 6, 0, 0]} name="Pedidos" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <h3 className="text-sm font-bold">Produtos mais vendidos</h3>
          <p className="text-xs text-muted-foreground">Por quantidade no período</p>
          <div className="mt-4 space-y-3">
            {report.top.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">Sem dados no período</p>}
            {report.top.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.name}</span>
                <span className="text-xs text-muted-foreground">{p.count}x</span>
                <span className="w-20 text-right text-sm font-bold">{formatBRL(p.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ icon: Icon, label, value }: { icon: typeof TrendingUp; label: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <p className="mt-2.5 truncate text-lg font-extrabold tracking-tight">{value}</p>
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
    </div>
  );
}