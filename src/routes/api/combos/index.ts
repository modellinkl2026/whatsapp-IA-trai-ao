import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { listCombos, createCombo } from "@/lib/data";
import type { Combo } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/combos")({
  GET: async ({ request }) => {
    const url = new URL(request.url);
    const est = await getOwnedEstablishment(request, url.searchParams.get("establishmentId"));
    if (!est) return errorResponse("Não autorizado", 401);
    const { data } = await listCombos(est.id);
    return okResponse(data ?? []);
  },
  POST: async ({ request }) => {
    const body = (await request.json().catch(() => null)) as (Partial<Combo> & { establishmentId?: string }) | null;
    if (!body?.establishmentId || !body.name?.trim()) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { data, error } = await createCombo({
      establishment_id: est.id,
      name: body.name.trim(),
      description: body.description ?? "",
      image: body.image ?? null,
      price: Number(body.price) || 0,
      promo_price: body.promo_price != null ? Number(body.promo_price) : null,
      items: body.items ?? [],
      active: body.active ?? true,
    });
    if (error) return errorResponse(error.message);
    return okResponse(data);
  },
});