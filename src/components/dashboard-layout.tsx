import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  UtensilsCrossed,
  ClipboardList,
  Users,
  TicketPercent,
  BarChart3,
  Palette,
  Settings,
  QrCode,
  LogOut,
  ChevronDown,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useEstablishments } from "@/lib/hooks";
import { apiFetch } from "@/lib/api-client";

const NAV = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Visão geral", match: "/dashboard" },
  { to: "/dashboard/menu", icon: UtensilsCrossed, label: "Cardápio", match: "/dashboard/menu" },
  { to: "/dashboard/orders", icon: ClipboardList, label: "Pedidos", match: "/dashboard/orders" },
  { to: "/dashboard/customers", icon: Users, label: "Clientes", match: "/dashboard/customers" },
  { to: "/dashboard/coupons", icon: TicketPercent, label: "Cupons", match: "/dashboard/coupons" },
  { to: "/dashboard/reports", icon: BarChart3, label: "Relatórios", match: "/dashboard/reports" },
  { to: "/dashboard/customize", icon: Palette, label: "Personalizar", match: "/dashboard/customize" },
  { to: "/dashboard/settings", icon: Settings, label: "Configurações", match: "/dashboard/settings" },
  { to: "/dashboard/qr", icon: QrCode, label: "QR Code", match: "/dashboard/qr" },
];

export function useCurrentEstablishment() {
  const [estId, setEstId] = useState<string | null>(null);
  useEffect(() => {
    try {
      const stored = localStorage.getItem("activeEstablishment");
      if (stored) setEstId(stored);
    } catch {
      /* noop */
    }
  }, []);
  return { estId, setEstId: (id: string) => {
    setEstId(id);
    try {
      localStorage.setItem("activeEstablishment", id);
    } catch { /* noop */ }
  } };
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { data: establishments, isLoading } = useEstablishments();
  const { estId, setEstId } = useCurrentEstablishment();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && establishments && establishments.length > 0) {
      if (!estId || !establishments.some((e) => e.id === estId)) {
        setEstId(establishments[0].id);
      }
    }
  }, [isLoading, establishments, estId, setEstId]);

  const current = establishments?.find((e) => e.id === estId) ?? establishments?.[0];

  const handleLogout = async () => {
    await logout();
    navigate({ to: "/" });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="skeleton h-24 w-24 rounded-2xl" />
      </div>
    );
  }

  if (!isLoading && establishments && establishments.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <UtensilsCrossed className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-xl font-extrabold">Você ainda não tem um cardápio</h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">Crie seu primeiro cardápio em poucos minutos com o assistente guiado.</p>
        <Link
          to="/onboarding"
          className="mt-6 rounded-full bg-primary px-7 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 hover:brightness-110"
        >
          Criar meu cardápio
        </Link>
      </div>
    );
  }

  if (!current) return null;

  const navLinks = NAV.map((item) => ({
    ...item,
    active: location.pathname.startsWith(item.match),
  }));

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r bg-card lg:flex">
        <div className="flex h-16 items-center gap-2 border-b px-5 font-extrabold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <UtensilsCrossed className="h-4 w-4" />
          </span>
          <span>
            Cardápio<span className="text-primary">Digital</span>
          </span>
        </div>

        <div className="border-b p-3">
          <EstablishmentSelect value={current.id} options={establishments ?? []} onChange={setEstId} />
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to as never}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                item.active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <item.icon className="h-[18px] w-[18px]" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t p-3">
          <Link
            to={`/${current.slug}`}
            target="_blank"
            className="mb-1 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-accent hover:text-foreground"
          >
            <ExternalLink className="h-[18px] w-[18px]" /> Ver cardápio
          </Link>
          <button
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-500/10"
          >
            <LogOut className="h-[18px] w-[18px]" /> Sair
          </button>
          <div className="mt-2 px-3.5 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">{user?.name}</p>
            <p className="truncate">{user?.email}</p>
          </div>
        </div>
      </aside>

      {/* Topbar mobile */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-card px-4 lg:hidden">
        <button onClick={() => setMobileOpen(true)} aria-label="Abrir menu">
          <Menu className="h-6 w-6" />
        </button>
        <span className="text-sm font-extrabold">Painel</span>
        <Link to={`/${current.slug}`} target="_blank" aria-label="Ver cardápio">
          <ExternalLink className="h-5 w-5" />
        </Link>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setMobileOpen(false)}>
          <aside className="flex h-full w-72 flex-col bg-card" onClick={(e) => e.stopPropagation()}>
            <div className="flex h-14 items-center justify-between border-b px-4">
              <span className="font-extrabold">
                Cardápio<span className="text-primary">Digital</span>
              </span>
              <button onClick={() => setMobileOpen(false)} aria-label="Fechar">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b p-3">
              <EstablishmentSelect value={current.id} options={establishments ?? []} onChange={setEstId} />
            </div>
            <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to as never}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                    item.active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-[18px] w-[18px]" />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="border-t p-3">
              <button
                onClick={() => void handleLogout()}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-red-600"
              >
                <LogOut className="h-[18px] w-[18px]" /> Sair
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="lg:pl-60">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">{children}</div>
      </main>

      {/* Bottom nav mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t bg-card py-1.5 lg:hidden">
        {navLinks.slice(0, 5).map((item) => (
          <Link
            key={item.to}
            to={item.to as never}
            className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-semibold ${
              item.active ? "text-primary" : "text-muted-foreground"
            }`}
          >
            <item.icon className="h-5 w-5" />
            {item.label.split(" ")[0]}
          </Link>
        ))}
      </nav>

      <div className="h-16 lg:hidden" />
    </div>
  );
}

function EstablishmentSelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { id: string; name: string; slug: string }[];
  onChange: (id: string) => void;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-input bg-background px-3.5 py-2.5 pr-9 text-sm font-semibold outline-none focus:border-ring"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

export async function requireOwnerRoute() {
  const user = await apiFetch<{ id: string } | null>("/api/auth/me").catch(() => null);
  return user;
}