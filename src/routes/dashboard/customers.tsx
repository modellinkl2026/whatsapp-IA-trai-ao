import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Search, User, MessageCircle, Receipt } from "lucide-react";
import { useCurrentEstablishment } from "@/components/dashboard-layout";
import { useCustomers } from "@/lib/hooks";
import { formatBRL, formatDate, toWhatsappNumber } from "@/lib/format";

export const Route = createFileRoute("/dashboard/customers")({
  component: CustomersPage,
});

function CustomersPage() {
  const { estId } = useCurrentEstablishment();
  const { data: customers } = useCustomers(estId);
  const [query, setQuery] = useState("");

  const filtered = (customers ?? []).filter(
    (c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.replace(/\D/g, "").includes(query.replace(/\D/g, "")),
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Clientes</h1>
        <p className="text-sm text-muted-foreground">
          {customers?.length ?? 0} cliente(s) — dados protegidos conforme a LGPD
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome ou telefone..."
          className="w-full rounded-xl border border-input bg-card py-3 pl-11 pr-4 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
          <User className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-bold">Nenhum cliente encontrado</p>
          <p className="mt-1 text-xs text-muted-foreground">Os clientes que fizerem pedidos aparecem aqui.</p>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="hidden grid-cols-[1fr_1fr_1fr_1fr_auto] gap-3 border-b bg-muted/50 px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground sm:grid">
          <span>Cliente</span>
          <span>Pedidos</span>
          <span>Total gasto</span>
          <span>Último pedido</span>
          <span className="text-right">Ações</span>
        </div>
        <div className="divide-y">
          {filtered.map((c) => (
            <div key={c.id} className="grid grid-cols-2 gap-2 px-5 py-4 sm:grid-cols-[1fr_1fr_1fr_1fr_auto] sm:items-center sm:gap-3">
              <div className="col-span-2 sm:col-span-1">
                <p className="text-sm font-bold">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.phone}</p>
              </div>
              <div>
                <p className="text-sm font-bold">{c.total_orders}</p>
                <p className="text-[11px] text-muted-foreground sm:hidden">pedidos</p>
              </div>
              <div>
                <p className="text-sm font-bold">{formatBRL(c.total_spent)}</p>
                <p className="text-[11px] text-muted-foreground sm:hidden">total</p>
              </div>
              <div>
                <p className="text-sm">{c.last_order_at ? formatDate(c.last_order_at) : "—"}</p>
              </div>
              <div className="col-span-2 flex justify-start gap-2 sm:col-span-1 sm:justify-end">
                <a
                  href={`https://wa.me/${toWhatsappNumber(c.phone)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold text-green-600 hover:bg-green-500/10"
                >
                  <MessageCircle className="h-4 w-4" /> WhatsApp
                </a>
                <span className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold text-muted-foreground">
                  <Receipt className="h-4 w-4" /> Histórico em "Pedidos"
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}