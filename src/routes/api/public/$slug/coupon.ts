import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, rateLimit } from "@/lib/api";
import { getCouponByCode } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/public/$slug/coupon")({
  GET: async ({ request, params }) => {
    if (!rateLimit(request, 60, 60_000)) return errorResponse("Muitas tentativas. Aguarde um instante.", 429);
    const url = new URL(request.url);
    const code = url.searchParams.get("code")?.trim().toUpperCase();
    if (!code) return errorResponse("Código do cupom é obrigatório");

    const { getEstablishmentBySlug } = await import("@/lib/data");
    const { data: est } = await getEstablishmentBySlug(params.slug);
    if (!est) return errorResponse("Estabelecimento não encontrado", 404);

    const subtotal = Number(url.searchParams.get("subtotal")) || 0;

    const { data: coupon } = await getCouponByCode(est.id, code);
    if (!coupon || !coupon.active) return errorResponse("Cupom inválido");

    const now = Date.now();
    if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) return errorResponse("Este cupom ainda não está ativo");
    if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) return errorResponse("Este cupom expirou");
    if (coupon.max_uses && coupon.used_count >= coupon.max_uses) return errorResponse("Este cupom esgotou");

    let discount = 0;
    if (coupon.type === "percent") discount = (subtotal * coupon.value) / 100;
    if (coupon.type === "fixed") discount = Math.min(coupon.value, subtotal);
    if (coupon.min_order && subtotal < coupon.min_order) {
      return errorResponse(`Pedido mínimo para este cupom: R$ ${coupon.min_order.toFixed(2).replace(".", ",")}`);
    }

    return okResponse({ code, type: coupon.type, value: coupon.value, discount });
  },
});