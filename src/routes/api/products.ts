import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, getOwnedEstablishment } from "@/lib/api";
import { createProduct, listProducts } from "@/lib/data";
import type { Product } from "@/lib/types";

export const APIRoute = createAPIFileRoute("/api/products")({
  POST: async ({ request }) => {
    const body = (await request.json().catch(() => null)) as Partial<Product> & { establishmentId?: string } | null;
    if (!body?.establishmentId || !body.name?.trim() || !body.category_id) return errorResponse("Dados incompletos");
    const est = await getOwnedEstablishment(request, body.establishmentId);
    if (!est) return errorResponse("Não autorizado", 401);
    const { data: existing } = await listProducts(est.id);
    const { data, error } = await createProduct({
      establishment_id: est.id,
      category_id: body.category_id,
      name: body.name.trim(),
      description: body.description ?? "",
      price: Number(body.price) || 0,
      promo_price: body.promo_price != null ? Number(body.promo_price) : null,
      image: body.image ?? null,
      active: body.active ?? true,
      featured: body.featured ?? false,
      tags: body.tags ?? [],
      order: (existing ?? []).length,
      variants: body.variants ?? [],
    });
    if (error) return errorResponse(error.message);
    return okResponse(data);
  },
});