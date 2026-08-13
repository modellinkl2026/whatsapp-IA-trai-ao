import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse } from "@/lib/api";
import { getEstablishmentBySlug, listCategories, listProducts, listCombos, getTheme } from "@/lib/data";
import { defaultTheme } from "@/lib/seed";

export const APIRoute = createAPIFileRoute("/api/public/$slug")({
  GET: async ({ params }) => {
    const { data: est } = await getEstablishmentBySlug(params.slug);
    if (!est) return errorResponse("Estabelecimento não encontrado", 404);
    const [categories, products, combos, theme] = await Promise.all([
      listCategories(est.id),
      listProducts(est.id),
      listCombos(est.id),
      getTheme(est.id),
    ]);
    return okResponse({
      establishment: est,
      categories: (categories.data ?? []).map((c) => ({ ...c, products: (products.data ?? []).filter((p) => p.category_id === c.id && p.active) })),
      combos: (combos.data ?? []).filter((c) => c.active),
      theme: theme.data ?? defaultTheme(est.id),
    });
  },
});