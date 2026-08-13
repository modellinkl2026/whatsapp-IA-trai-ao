export type Role = "super_admin" | "owner";

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  status: "active" | "blocked";
  created_at: string;
};

export type Plan = {
  id: string;
  name: string;
  slug: string;
  price: number;
  description: string;
  features: string[];
  limits: {
    products: number;
    categories: number;
    orders: boolean;
    coupons: boolean;
    reports: boolean;
    customization: boolean;
  };
  active: boolean;
};

export type Subscription = {
  id: string;
  user_id: string;
  plan_id: string;
  status: "active" | "trialing" | "canceled" | "past_due";
  started_at: string;
  ends_at?: string;
};

export type EstablishmentType =
  | "lanchonete"
  | "pizzaria"
  | "pastelaria"
  | "restaurante"
  | "hamburgueria"
  | "acai"
  | "cafeteria"
  | "doceria"
  | "food_truck"
  | "outro";

export type ServiceMode = "delivery" | "pickup" | "dine_in";

export type DeliveryConfig = {
  fixedFee: number | null;
  freeAbove: number | null;
  minOrder: number | null;
  estimatedTime: string;
  zones: DeliveryZone[];
};

export type DeliveryZone = {
  id: string;
  name: string;
  fee: number;
};

export type BusinessHour = {
  day: number; // 0 = domingo ... 6 = sábado
  open: string;
  close: string;
  closed: boolean;
};

export type Address = {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  reference?: string;
};

export type Establishment = {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  type: EstablishmentType;
  logo: string | null;
  cover: string | null;
  description: string;
  tagline: string;
  whatsapp: string;
  phone: string;
  address: Address | null;
  serviceModes: ServiceMode[];
  delivery: DeliveryConfig;
  hours: BusinessHour[];
  temporarilyClosed: boolean;
  status: "draft" | "active" | "blocked";
  created_at: string;
};

export type Category = {
  id: string;
  establishment_id: string;
  name: string;
  emoji: string;
  order: number;
};

export type OptionItem = {
  id: string;
  name: string;
  price: number;
  image?: string | null;
};

export type VariantGroup = {
  id: string;
  name: string;
  min: number; // mínimos selecionáveis (0 = opcional)
  max: number; // máximos selecionáveis
  items: OptionItem[];
};

export type Product = {
  id: string;
  establishment_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  promo_price: number | null;
  image: string | null;
  active: boolean;
  featured: boolean;
  tags: string[];
  order: number;
  variants: VariantGroup[];
  created_at: string;
};

export type ComboItem = {
  id: string;
  name: string;
  quantity: number;
};

export type Combo = {
  id: string;
  establishment_id: string;
  name: string;
  description: string;
  image: string | null;
  price: number;
  promo_price: number | null;
  items: ComboItem[];
  active: boolean;
  created_at: string;
};

export type OrderStatus = "new" | "confirmed" | "preparing" | "delivering" | "completed" | "canceled";

export type PaymentMethod = "money" | "pix" | "card_debit" | "card_credit" | "card";

export type OrderItemOption = {
  variantName: string;
  itemName: string;
  price: number;
};

export type OrderItem = {
  id: string;
  type: "product" | "combo";
  ref_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  options: OrderItemOption[];
  notes: string;
  total: number;
};

export type OrderCustomer = {
  name: string;
  phone: string;
  address?: Address;
};

export type Order = {
  id: string;
  number: number;
  establishment_id: string;
  customer_id: string | null;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  coupon_code: string | null;
  customer: OrderCustomer;
  delivery_mode: ServiceMode;
  payment_method: PaymentMethod;
  change_for: string;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type Customer = {
  id: string;
  establishment_id: string;
  name: string;
  phone: string;
  address?: Address;
  total_orders: number;
  total_spent: number;
  last_order_at: string | null;
  created_at: string;
};

export type Coupon = {
  id: string;
  establishment_id: string;
  code: string;
  type: "percent" | "fixed" | "free_delivery";
  value: number;
  min_order: number | null;
  starts_at: string | null;
  expires_at: string | null;
  max_uses: number | null;
  used_count: number;
  active: boolean;
};

export type Theme = {
  id: string;
  establishment_id: string;
  template: string;
  primary: string;
  secondary: string;
  button: string;
  text: string;
  background: string;
  font: string;
  cardStyle: string;
  imageSize: string;
  darkMode: boolean;
};

export type PlatformSettings = {
  id: string;
  appName: string;
  appUrl: string;
  currency: string;
  maintenance: boolean;
};

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
};

export type AdminStats = {
  users: number;
  establishments: number;
  active: number;
  blocked: number;
  orders: number;
  revenue: number;
  subscriptions: number;
};
