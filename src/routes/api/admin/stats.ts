import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireSuperAdmin } from "@/lib/api";
import { listEstablishments, listUsers, listOrders, countOrders, listPlans, listSubscriptions } from "@/lib/data";
import type { AdminStats } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/admin/stats")({
  GET: async ({ request }) => {
    const admin = await requireSuperAdmin(request);
    if (!admin) return errorResponse("Não autorizado", 401);
    const { data: establishments } = await listEstablishments();
    const { data: users } = await listUsers();
    const orders = await countOrders();
    const { data: plans } = await listPlans();
    const { data: subscriptions } = await listSubscriptions();

    let revenue = 0;
    for (const est of establishments ?? []) {
      const { data: orderList } = await listOrders(est.id);
      revenue += (orderList ?? []).filter((o) => o.status !== "canceled").reduce((s, o) => s + o.total, 0);
    }

    const stats: AdminStats = {
      users: users?.length ?? 0,
      establishments: establishments?.length ?? 0,
      active: establishments?.filter((e) => e.status === "active").length ?? 0,
      blocked: establishments?.filter((e) => e.status === "blocked").length ?? 0,
      orders,
      revenue,
      subscriptions: subscriptions?.length ?? 0,
    };
    void plans;
    return okResponse(stats);
  },
});