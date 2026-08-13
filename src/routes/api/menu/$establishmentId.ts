import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { listCategories } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/menu/$establishmentId")({
  GET: async ({ request, params }) => {
    const est = await getOwnedEstablishment(request, params.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { data } = await listCategories(est.id);
    return okResponse(data ?? []);
  },
});