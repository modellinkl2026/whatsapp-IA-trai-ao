import { createFileRoute, redirect, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useMemo } from "react";
import { LayoutDashboard, Store, Users, CreditCard, Settings, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
  beforeLoad: async () => {
    const { getAuthUser } = await import("@/lib/auth-server");
    const user = await getAuthUser().catch(() => null);
    if (!user) throw redirect({ to: "/login" });
    if (user.role !== "super_admin") throw redirect({ to: "/dashboard" });
  },
});

const NAV = [
  { to: "/admin", label: "Visão geral", icon: LayoutDashboard, exact: true },
  { to: "/admin/establishments", label: "Estabelecimentos", icon: Store },
  { to: "/admin/users", label: "Usuários", icon: Users },
  { to: "/admin/plans", label: "Planos", icon: CreditCard },
  { to: "/admin/settings", label: "Configurações", icon: Settings },
] as const;

function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const active = useMemo(() => NAV.find((n) => (n.exact ? pathname === n.to : pathname.startsWith(n.to)))?.to ?? "/admin", [pathname]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold leading-tight">Painel Admin</p>
              <p className="text-[11px] text-muted-foreground">Cardápio Digital</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs font-semibold text-muted-foreground sm:block">{user?.name}</span>
            <button
              onClick={() => void logout()}
              className="rounded-full border px-4 py-1.5 text-xs font-bold text-muted-foreground hover:bg-accent"
            >
              Sair
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <nav className="mb-6 flex gap-1.5 overflow-x-auto rounded-full border bg-card p-1.5">
          {NAV.map((n) => {
            const isActive = active === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <n.icon className="h-3.5 w-3.5" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <Outlet />
      </div>
    </div>
  );
}