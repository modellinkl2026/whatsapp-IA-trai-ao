import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard-layout";
import { apiFetch } from "@/lib/api-client";

export const Route = createFileRoute("/dashboard")({
  component: DashboardLayout,
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.fetchQuery({
      queryKey: ["auth-me"],
      queryFn: () => apiFetch<{ id: string; role: string } | null>("/api/auth/me").catch(() => null),
    }).catch(() => null);
    if (!user) throw redirect({ to: "/login" });
  },
});

function DashboardLayout() {
  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}