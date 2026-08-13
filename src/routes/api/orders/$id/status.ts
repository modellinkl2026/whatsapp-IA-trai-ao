import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse } from "@/lib/api";
import { getOrder, updateOrderStatus } from "@/lib/data";
import type { OrderStatus } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/orders/$id/status")({
  PATCH: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as { establishmentId?: string; status?: OrderStatus } | null;
    if (!body?.establishmentId || !body.status) return errorResponse("Dados incompletos");
    const { getEstablishment } = await import("@/lib/data");
    const { getSessionUser } = await import("@/lib/auth");
    const user = await getSessionUser(request);
    if (!user) return errorResponse("Não autorizado", 401);
    const { data: est } = await getEstablishment(body.establishmentId);
    if (!est || est.user_id !== user.id) return errorResponse("Não autorizado", 401);
    const { data: order } = await getOrder(params.id);
    if (!order || order.establishment_id !== est.id) return errorResponse("Pedido não encontrado", 404);
    if (!["new", "confirmed", "preparing", "delivering", "completed", "canceled"].includes(body.status)) {
      return errorResponse("Status inválido");
    }
    const { data, error } = await updateOrderStatus(params.id, body.status);
    if (error) return errorResponse(error.message);
    return okResponse(data);
  },
});