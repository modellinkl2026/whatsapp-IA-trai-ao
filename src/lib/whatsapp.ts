import type { Order } from "@/lib/types";
import { formatBRL, onlyDigits } from "@/lib/format";

export function orderWhatsappMessage(estName: string, order: Order, notes: string): string {
  const lines: string[] = [];
  lines.push(`🛒 *Novo pedido — ${estName}*`);
  lines.push("──────────────────");
  for (const item of order.items) {
    lines.push(`${item.quantity}x ${item.name} — ${formatBRL(item.total)}`);
    for (const opt of item.options) {
      lines.push(`  • ${opt.variantName}: ${opt.itemName}${opt.price ? ` (+${formatBRL(opt.price)})` : ""}`);
    }
    if (item.notes) lines.push(`  📝 ${item.notes}`);
  }
  lines.push("──────────────────");
  if (order.subtotal > 0) lines.push(`Subtotal: ${formatBRL(order.subtotal)}`);
  if (order.delivery_fee > 0) lines.push(`Entrega: ${formatBRL(order.delivery_fee)}`);
  if (order.discount > 0) lines.push(`Desconto: -${formatBRL(order.discount)}`);
  lines.push(`*TOTAL: ${formatBRL(order.total)}*`);
  lines.push("──────────────────");
  lines.push(`👤 ${order.customer.name}`);
  lines.push(`📞 ${order.customer.phone}`);
  if (order.delivery_mode === "delivery" && order.customer.address) {
    const a = order.customer.address;
    lines.push(`🚚 *Entrega* — ${a.street}, ${a.number}${a.complement ? ` - ${a.complement}` : ""}${a.neighborhood ? ` (${a.neighborhood})` : ""}`);
    if (a.reference) lines.push(`📍 Ref: ${a.reference}`);
  } else {
    lines.push(`🏪 *${order.delivery_mode === "pickup" ? "Retirada" : "Consumo no local"}*`);
  }
  lines.push(`💳 Pagamento: ${order.payment_method.toUpperCase()}${order.change_for ? ` — troco para ${order.change_for}` : ""}`);
  if (order.coupon_code) lines.push(`🏷️ Cupom: ${order.coupon_code}`);
  if (order.notes || notes) lines.push(`📝 Obs: ${order.notes || notes}`);
  return lines.join("\n");
}

export function whatsappUrl(whatsapp: string, text: string): string {
  const phone = onlyDigits(whatsapp);
  const d = phone.startsWith("55") ? phone : `55${phone}`;
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}