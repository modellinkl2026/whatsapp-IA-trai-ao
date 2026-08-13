import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { reorderProducts } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/products/reorder")({
  POST: async ({ request }) => {
    const body = (await request.json().catch(() => null)) as { establishmentId?: string; ids?: string[] } | null;
    if (!body?.establishmentId || !Array.isArray(body.ids)) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    await reorderProducts(body.ids);
    return okResponse({ reordered: true });
  },
});