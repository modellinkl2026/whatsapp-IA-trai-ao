import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireOwner, isPublicSlug } from "@/lib/api";
import { listEstablishmentsByUser, createEstablishment, slugAvailable } from "@/lib/data";
import { defaultTheme } from "@/lib/seed";
import { saveTheme } from "@/lib/data";
import type { Establishment } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/establishments")({
  GET: async ({ request }) => {
    const user = await requireOwner(request);
    if (!user) return errorResponse("Não autorizado", 401);
    const { data } = await listEstablishmentsByUser(user.id);
    return okResponse(data ?? []);
  },
  POST: async ({ request }) => {
    const user = await requireOwner(request);
    if (!user) return errorResponse("Não autorizado", 401);
    const body = (await request.json().catch(() => null)) as Partial<Establishment> | null;
    if (!body?.name?.trim()) return errorResponse("Informe o nome do estabelecimento");
    if (!body.slug || !isPublicSlug(body.slug)) return errorResponse("Link inválido. Use apenas letras e números (3 a 40 caracteres)");
    if (!(await slugAvailable(body.slug))) return errorResponse("Este link já está em uso");

    const base = body as Omit<Establishment, "id" | "created_at">;
    const { data: est, error } = await createEstablishment({
      ...base,
      name: body.name.trim(),
      slug: body.slug,
      status: body.status ?? "draft",
      user_id: user.id,
    });
    if (error || !est) return errorResponse(error?.message ?? "Falha ao criar");
    await saveTheme(defaultTheme(est.id));
    return okResponse(est);
  },
});