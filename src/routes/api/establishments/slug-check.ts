import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse } from "@/lib/api";
import { slugAvailable } from "@/lib/data";
import { isPublicSlug } from "@/lib/api";

export const APIRoute = createAPIFileRoute("/api/establishments/slug-check")({
  POST: async ({ request }) => {
    const body = (await request.json().catch(() => null)) as { slug?: string; ignoreId?: string } | null;
    const slug = body?.slug?.trim().toLowerCase() ?? "";
    if (!isPublicSlug(slug)) return errorResponse("Inválido");
    const available = await slugAvailable(slug, body?.ignoreId);
    return okResponse({ available });
  },
});