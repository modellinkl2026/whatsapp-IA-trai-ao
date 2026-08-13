import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireOwner } from "@/lib/api";
import { listCustomers } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/customers")({
  GET: async ({ request }) => {
    const user = await requireOwner(request);
    if (!user) return errorResponse("Não autorizado", 401);
    const url = new URL(request.url);
    const establishmentId = url.searchParams.get("establishmentId");
    if (!establishmentId) return errorResponse("Faltando estabelecimento");
    const { getEstablishment } = await import("@/lib/data");
    const { data: est } = await getEstablishment(establishmentId);
    if (!est || est.user_id !== user.id) return errorResponse("Não autorizado", 401);
    const { data } = await listCustomers(establishmentId);
    return okResponse(data ?? []);
  },
});