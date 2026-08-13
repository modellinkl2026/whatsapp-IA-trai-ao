import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { getTheme, saveTheme } from "@/lib/data";
import { defaultTheme } from "@/lib/seed";
import type { Theme } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/theme/$establishmentId")({
  GET: async ({ request, params }) => {
    const est = await getOwnedEstablishment(request, params.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { data } = await getTheme(est.id);
    return okResponse(data ?? defaultTheme(est.id));
  },
  PUT: async ({ request, params }) => {
    const est = await getOwnedEstablishment(request, params.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const body = (await request.json().catch(() => null)) as Partial<Theme> | null;
    if (!body) return errorResponse("Body inválido");
    const existing = (await getTheme(est.id)).data ?? defaultTheme(est.id);
    const theme: Theme = { ...existing, ...body, establishment_id: est.id };
    const { data, error } = await saveTheme(theme);
    if (error) return errorResponse(error.message);
    return okResponse(data);
  },
});