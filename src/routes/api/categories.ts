import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { createCategory } from "@/lib/data";
import { uid } from "@/lib/format";

export const APIRoute = createAPIFileRoute("/api/categories")({
  POST: async ({ request }) => {
    const body = (await request.json().catch(() => null)) as { establishmentId?: string; name?: string; emoji?: string } | null;
    if (!body?.establishmentId || !body.name?.trim()) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { listCategories } = await import("@/lib/data");
    const { data: existing } = await listCategories(est.id);
    const { data, error } = await createCategory({
      id: uid(),
      establishment_id: est.id,
      name: body.name.trim(),
      emoji: body.emoji ?? "",
      order: (existing ?? []).length,
    });
    if (error) return errorResponse(error.message);
    return okResponse(data);
  },
});