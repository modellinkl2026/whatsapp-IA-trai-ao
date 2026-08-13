import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireSuperAdmin } from "@/lib/api";
import { listEstablishments, updateEstablishment } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/admin/establishments")({
  GET: async ({ request }) => {
    const admin = await requireSuperAdmin(request);
    if (!admin) return errorResponse("Não autorizado", 401);
    const { data } = await listEstablishments();
    return okResponse(data ?? []);
  },
  PATCH: async ({ request }) => {
    const admin = await requireSuperAdmin(request);
    if (!admin) return errorResponse("Não autorizado", 401);
    const body = (await request.json().catch(() => null)) as { id?: string; status?: "active" | "blocked" | "draft" } | null;
    if (!body?.id || !body.status) return errorResponse("Dados incompletos");
    const { data, error } = await updateEstablishment(body.id, { status: body.status });
    if (error || !data) return errorResponse(error?.message ?? "Estabelecimento não encontrado", 404);
    return okResponse(data);
  },
});