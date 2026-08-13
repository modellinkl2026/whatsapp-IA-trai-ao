import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { updateCategory, deleteCategory } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/categories/$id")({
  PATCH: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as { establishmentId?: string; name?: string; emoji?: string } | null;
    if (!body?.establishmentId) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { data, error } = await updateCategory(params.id, {
      name: body.name?.trim(),
      emoji: body.emoji,
    });
    if (error || !data) return errorResponse(error?.message ?? "Não encontrada", 404);
    return okResponse(data);
  },
  DELETE: async ({ request, params }) => {
    const body = (await request.json().catch(() => null)) as { establishmentId?: string } | null;
    if (!body?.establishmentId) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    await deleteCategory(params.id);
    return okResponse({ deleted: true });
  },
});