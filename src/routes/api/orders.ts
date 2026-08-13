import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, rateLimit, requireOwner } from "@/lib/api";
import { listOrders, createOrder, upsertCustomer, addOrderToCustomer, createNotification, getEstablishment } from "@/lib/data";
import { getCouponByCode, incrementCouponUse } from "@/lib/data";
import type { Order, OrderItem, ServiceMode, PaymentMethod } from "@/lib/types";

type OrderInput = {
  establishmentId: string;
  customer: { name: string; phone: string; address?: { street: string; number: string; complement?: string; neighborhood: string; city: string; reference?: string } };
  deliveryMode: ServiceMode;
  paymentMethod: PaymentMethod;
  changeFor?: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  couponCode?: string;
};

export const APIRoute = createAPIFileRoute("/api/orders")({
  GET: async ({ request }) => {
    const user = await requireOwner(request);
    if (!user) return errorResponse("Não autorizado", 401);
    const url = new URL(request.url);
    const establishmentId = url.searchParams.get("establishmentId");
    if (!establishmentId) return errorResponse("Faltando estabelecimento");
    const { getEstablishment: ge } = await import("@/lib/data");
    const { data: est } = await ge(establishmentId);
    if (!est || est.user_id !== user.id) return errorResponse("Não autorizado", 401);
    const { data } = await listOrders(establishmentId);
    return okResponse(data ?? []);
  },
  POST: async ({ request }) => {
    if (!rateLimit(request, 20, 60_000)) return errorResponse("Muitos pedidos enviados. Aguarde um instante.", 429);
    const body = (await request.json().catch(() => null)) as OrderInput | null;
    if (!body?.establishmentId || !body.customer?.name?.trim() || !body.customer?.phone || !body.items?.length) {
      return errorResponse("Dados incompletos");
    }
    const { data: est } = await getEstablishment(body.establishmentId);
    if (!est) return errorResponse("Estabelecimento não encontrado", 404);
    if (est.status !== "active") return errorResponse("Estabelecimento indisponível", 403);

    let discount = 0;
    let couponId: string | null = null;
    if (body.couponCode) {
      const { data: coupon } = await getCouponByCode(est.id, body.couponCode);
      if (!coupon || !coupon.active) return errorResponse("Cupom inválido");
      const now = Date.now();
      if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) return errorResponse("Cupom ainda não ativo");
      if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) return errorResponse("Cupom expirado");
      if (coupon.max_uses && coupon.used_count >= coupon.max_uses) return errorResponse("Cupom esgotado");
      if (coupon.min_order && body.subtotal < coupon.min_order) return errorResponse(`Pedido mínimo para este cupom: R$ ${coupon.min_order.toFixed(2)}`);
      if (coupon.type === "percent") discount = (body.subtotal * coupon.value) / 100;
      if (coupon.type === "fixed") discount = Math.min(coupon.value, body.subtotal);
      couponId = coupon.id;
    }

    let deliveryFee = body.deliveryMode === "delivery" ? Number(body.deliveryFee) || 0 : 0;
    if (couponId && body.couponCode) {
      const { data: coupon } = await getCouponByCode(est.id, body.couponCode);
      if (coupon?.type === "free_delivery") deliveryFee = 0;
    }

    const total = Math.max(0, body.subtotal + deliveryFee - discount);

    const { data: customer } = await upsertCustomer({
      establishment_id: est.id,
      name: body.customer.name.trim(),
      phone: body.customer.phone,
      address: body.customer.address,
    });

    const { data: order, error } = await createOrder({
      establishment_id: est.id,
      customer_id: customer?.id ?? null,
      status: "new",
      items: body.items,
      subtotal: body.subtotal,
      delivery_fee: deliveryFee,
      discount,
      total,
      coupon_code: body.couponCode?.toUpperCase() ?? null,
      customer: {
        name: body.customer.name.trim(),
        phone: body.customer.phone,
        address: body.customer.address,
      },
      delivery_mode: body.deliveryMode,
      payment_method: body.paymentMethod,
      change_for: body.changeFor ?? "",
      notes: body.notes ?? "",
    });

    if (error || !order) return errorResponse(error?.message ?? "Falha ao criar pedido", 500);
    if (customer?.id) await addOrderToCustomer(customer.id, total);
    if (couponId) await incrementCouponUse(couponId);

    await createNotification({
      user_id: est.user_id,
      title: `Novo pedido #${order.number}`,
      body: `${order.customer.name} — ${order.total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}`,
    });

    return okResponse(order);
  },
});