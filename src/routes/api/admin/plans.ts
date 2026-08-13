import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireSuperAdmin } from "@/lib/api";
import { savePlan } from "@/lib/data";
import type { Plan } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/admin/plans")({
  PUT: async ({ request }) => {
    const admin = await requireSuperAdmin(request);
    if (!admin) return errorResponse("Não autorizado", 401);
    const body = (await request.json().catch(() => null)) as Plan | null;
    if (!body?.id || !body.name) return errorResponse("Dados incompletos");
    const { data, error } = await savePlan(body);
    if (error) return errorResponse(error.message);
    return okResponse(data);
  },
});