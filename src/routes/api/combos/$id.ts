import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { updateCombo, deleteCombo } from "@/lib/data";
import type { Combo } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/combos/$id")({
  PATCH: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as (Partial<Combo> & { establishmentId?: string }) | null;
    if (!body?.establishmentId) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { establishmentId, ...patch } = body;
    const { data, error } = await updateCombo(params.id, patch);
    if (error || !data) return errorResponse(error?.message ?? "Não encontrado", 404);
    return okResponse(data);
  },
  DELETE: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as { establishmentId?: string } | null;
    if (!body?.establishmentId) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    await deleteCombo(params.id);
    return okResponse({ deleted: true });
  },
});