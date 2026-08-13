import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { listProducts } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/menu/$establishmentId/products")({
  GET: async ({ request, params }) => {
    const est = await getOwnedEstablishment(request, params.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { data } = await listProducts(est.id);
    return okResponse(data ?? []);
  },
});