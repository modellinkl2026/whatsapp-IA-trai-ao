import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment, isPublicSlug } from "@/lib/api";
import { getEstablishment, updateEstablishment, deleteEstablishment as removeEst } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/establishments/$id")({
  GET: async ({ request, params }) => {
    const est = await getOwnedEstablishment(request, params.id);
    if (!est) return errorResponse("Não autorizado", 401);
    return okResponse(est);
  },
  PATCH: async ({ request, params }) => {
    const est = await getOwnedEstablishment(request, params.id);
    if (!est) return errorResponse("Não autorizado", 401);
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return errorResponse("Body inválido");

    if (typeof body.slug === "string" && body.slug !== est.slug) {
      if (!isPublicSlug(body.slug)) return errorResponse("Link inválido. Use apenas letras e números (3 a 40 caracteres)");
      const { slugAvailable } = await import("@/lib/data");
      if (!(await slugAvailable(body.slug, est.id))) return errorResponse("Este link já está em uso");
    }

    const { data, error } = await updateEstablishment(est.id, body as never);
    if (error) return errorResponse(error.message);
    return okResponse(data);
  },
  DELETE: async ({ request, params }) => {
    const est = await getOwnedEstablishment(request, params.id);
    if (!est) return errorResponse("Não autorizado", 401);
    await removeEst(est.id);
    return okResponse({ deleted: true });
  },
});