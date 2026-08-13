import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { duplicateProduct } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/products/$id/duplicate")({
  POST: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as { establishmentId?: string } | null;
    if (!body?.establishmentId) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { data, error } = await duplicateProduct(params.id);
    if (error || !data) return errorResponse(error?.message ?? "Não encontrado", 404);
    return okResponse(data);
  },
});