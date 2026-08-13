import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { updateProduct, deleteProduct, getProduct } from "@/lib/data";
import type { Product } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/products/$id")({
  GET: async ({ request, params }) => {
    const body = await request.json().catch(() => null) as { establishmentId?: string } | null;
    const est = await getOwnedEstablishment(request, body?.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { data } = await getProduct(params.id);
    if (!data || data.establishment_id !== est.id) return errorResponse("Não encontrado", 404);
    return okResponse(data);
  },
  PATCH: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as (Partial<Product> & { establishmentId?: string }) | null;
    if (!body?.establishmentId) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { establishmentId, ...patch } = body;
    const { data, error } = await updateProduct(params.id, patch as Partial<Product>);
    if (error || !data) return errorResponse(error?.message ?? "Não encontrado", 404);
    return okResponse(data);
  },
  DELETE: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as { establishmentId?: string } | null;
    if (!body?.establishmentId) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    await deleteProduct(params.id);
    return okResponse({ deleted: true });
  },
});