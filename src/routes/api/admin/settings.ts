import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireSuperAdmin } from "@/lib/api";
import { getPlatformSettings, savePlatformSettings } from "@/lib/data";
import type { PlatformSettings } from "@/lib/types";

const DEFAULT: PlatformSettings = {
  id: "platform",
  appName: "Cardápio Digital",
  appUrl: "http://localhost:3000",
  currency: "BRL",
  maintenance: false,
};

export const APIRoute = createAPIFileRoute("/api/admin/settings")({
  GET: async ({ request }) => {
    const admin = await requireSuperAdmin(request);
    if (!admin) return errorResponse("Não autorizado", 401);
    const { data } = await getPlatformSettings();
    return okResponse(data ?? DEFAULT);
  },
  PUT: async ({ request }) => {
    const admin = await requireSuperAdmin(request);
    if (!admin) return errorResponse("Não autorizado", 401);
    const body = (await request.json().catch(() => null)) as Partial<PlatformSettings> | null;
    if (!body) return errorResponse("Body inválido");
    const existing = (await getPlatformSettings()).data ?? DEFAULT;
    const merged: PlatformSettings = { ...existing, ...body, id: "platform" };
    const { data, error } = await savePlatformSettings(merged);
    if (error) return errorResponse(error.message);
    return okResponse(data);
  },
});