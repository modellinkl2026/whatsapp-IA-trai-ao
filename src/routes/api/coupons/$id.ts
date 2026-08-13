import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireOwner } from "@/lib/api";
import { updateCoupon, deleteCoupon } from "@/lib/data";
import type { Coupon } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/coupons/$id")({
  PATCH: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as (Partial<Coupon> & { establishmentId?: string }) | null;
    if (!body?.establishmentId) return errorResponse("Dados incompletos");
    const user = await requireOwner(request);
    if (!user) return errorResponse("Não autorizado", 401);
    const { getEstablishment } = await import("@/lib/data");
    const { data: est } = await getEstablishment(body.establishmentId);
    if (!est || est.user_id !== user.id) return errorResponse("Não autorizado", 401);
    const { establishmentId, ...patch } = body;
    const { data, error } = await updateCoupon(params.id, patch);
    if (error || !data) return errorResponse(error?.message ?? "Não encontrado", 404);
    return okResponse(data);
  },
  DELETE: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as { establishmentId?: string } | null;
    if (!body?.establishmentId) return errorResponse("Dados incompletos");
    const user = await requireOwner(request);
    if (!user) return errorResponse("Não autorizado", 401);
    const { getEstablishment } = await import("@/lib/data");
    const { data: est } = await getEstablishment(body.establishmentId);
    if (!est || est.user_id !== user.id) return errorResponse("Não autorizado", 401);
    await deleteCoupon(params.id);
    return okResponse({ deleted: true });
  },
});