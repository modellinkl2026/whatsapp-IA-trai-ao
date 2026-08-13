const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatBRL(value: number): string {
  return brl.format(Number.isFinite(value) ? value : 0);
}

export function formatPhoneBR(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

export function toWhatsappNumber(phone: string): string {
  const d = onlyDigits(phone);
  if (d.length === 10) return `55${d}`;
  if (d.length === 11) return `55${d}`;
  return d.startsWith("55") ? d : `55${d}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `há ${d} dia${d > 1 ? "s" : ""}`;
  return formatDate(iso);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function uid(): string {
  return crypto.randomUUID();
}

export const DAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

export const ESTABLISHMENT_TYPES: Record<string, string> = {
  lanchonete: "Lanchonete",
  pizzaria: "Pizzaria",
  pastelaria: "Pastelaria",
  restaurante: "Restaurante",
  hamburgueria: "Hamburgueria",
  acai: "Açaiteria",
  cafeteria: "Cafeteria",
  doceria: "Doceria",
  food_truck: "Food Truck",
  outro: "Outro",
};

export const SERVICE_MODES: Record<string, string> = {
  delivery: "Entrega",
  pickup: "Retirada",
  dine_in: "Consumo no local",
};

export const ORDER_STATUS: Record<string, { label: string; color: string; dot: string }> = {
  new: { label: "Novo", color: "text-yellow-600 bg-yellow-500/10 border-yellow-500/30", dot: "bg-yellow-500" },
  confirmed: { label: "Confirmado", color: "text-blue-600 bg-blue-500/10 border-blue-500/30", dot: "bg-blue-500" },
  preparing: { label: "Em preparação", color: "text-orange-600 bg-orange-500/10 border-orange-500/30", dot: "bg-orange-500" },
  delivering: { label: "Saiu para entrega", color: "text-violet-600 bg-violet-500/10 border-violet-500/30", dot: "bg-violet-500" },
  completed: { label: "Concluído", color: "text-green-600 bg-green-500/10 border-green-500/30", dot: "bg-green-500" },
  canceled: { label: "Cancelado", color: "text-red-600 bg-red-500/10 border-red-500/30", dot: "bg-red-500" },
};

export const PAYMENT_LABELS: Record<string, string> = {
  money: "Dinheiro",
  pix: "PIX",
  card: "Cartão",
  card_debit: "Cartão de débito",
  card_credit: "Cartão de crédito",
};

export const FONTS = [
  { value: "Inter", label: "Inter (moderna)" },
  { value: "Playfair Display", label: "Playfair (elegante)" },
  { value: "Lora", label: "Lora (clássica)" },
  { value: "Poppins", label: "Poppins (arredondada)" },
  { value: "DM Sans", label: "DM Sans (limpa)" },
];

export const THEME_TEMPLATES: Record<string, string> = {
  moderno: "Moderno",
  restaurante: "Restaurante",
  pizzaria: "Pizzaria",
  hamburgueria: "Hamburgueria",
  minimalista: "Minimalista",
  elegante: "Elegante",
  dark: "Dark",
};

export const TEMPLATE_COLORS: Record<string, { primary: string; secondary: string; button: string; background: string; text: string; darkMode: boolean }> = {
  moderno: { primary: "#f97316", secondary: "#0ea5e9", button: "#f97316", background: "#ffffff", text: "#0f172a", darkMode: false },
  restaurante: { primary: "#b91c1c", secondary: "#d97706", button: "#b91c1c", background: "#fdfaf5", text: "#292524", darkMode: false },
  pizzaria: { primary: "#dc2626", secondary: "#facc15", button: "#dc2626", background: "#fffbf5", text: "#1c1917", darkMode: false },
  hamburgueria: { primary: "#ea580c", secondary: "#fde047", button: "#ea580c", background: "#fffbeb", text: "#1c1917", darkMode: false },
  minimalista: { primary: "#0f172a", secondary: "#64748b", button: "#0f172a", background: "#f8fafc", text: "#0f172a", darkMode: false },
  elegante: { primary: "#78350f", secondary: "#a16207", button: "#78350f", background: "#fafaf9", text: "#292524", darkMode: false },
  dark: { primary: "#f59e0b", secondary: "#ef4444", button: "#f59e0b", background: "#0b1220", text: "#f1f5f9", darkMode: true },
};