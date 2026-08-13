import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireOwner } from "@/lib/api";
import { listCoupons, createCoupon } from "@/lib/data";
import type { Coupon } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/coupons")({
  GET: async ({ request }) => {
    const user = await requireOwner(request);
    if (!user) return errorResponse("Não autorizado", 401);
    const url = new URL(request.url);
    const establishmentId = url.searchParams.get("establishmentId");
    if (!establishmentId) return errorResponse("Faltando estabelecimento");
    const { getEstablishment } = await import("@/lib/data");
    const { data: est } = await getEstablishment(establishmentId);
    if (!est || est.user_id !== user.id) return errorResponse("Não autorizado", 401);
    const { data } = await listCoupons(establishmentId);
    return okResponse(data ?? []);
  },
  POST: async ({ request }) => {
    const body = (await request.json().catch(() => null)) as (Partial<Coupon> & { establishmentId?: string }) | null;
    if (!body?.establishmentId || !body.code?.trim()) return errorResponse("Dados incompletos");
    const user = await requireOwner(request);
    if (!user) return errorResponse("Não autorizado", 401);
    const { getEstablishment } = await import("@/lib/data");
    const { data: est } = await getEstablishment(body.establishmentId);
    if (!est || est.user_id !== user.id) return errorResponse("Não autorizado", 401);
    const { data, error } = await createCoupon({
      establishment_id: est.id,
      code: body.code.trim().toUpperCase(),
      type: body.type ?? "percent",
      value: Number(body.value) || 0,
      min_order: body.min_order != null ? Number(body.min_order) : null,
      starts_at: body.starts_at ?? null,
      expires_at: body.expires_at ?? null,
      max_uses: body.max_uses != null ? Number(body.max_uses) : null,
      active: body.active ?? true,
    });
    if (error) return errorResponse(error.message);
    return okResponse(data);
  },
});