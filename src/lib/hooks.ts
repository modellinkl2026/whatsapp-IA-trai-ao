import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { apiDelete, apiFetch, apiPatch, apiPost, apiPut } from "@/lib/api-client";
import type {
  AdminStats,
  Category,
  Combo,
  Coupon,
  Customer,
  Establishment,
  Order,
  OrderStatus,
  Plan,
  PlatformSettings,
  Product,
  Theme,
  User,
} from "@/lib/types";

export function useEstablishments() {
  return useQuery({
    queryKey: ["establishments"],
    queryFn: () => apiFetch<Establishment[]>("/api/establishments"),
  });
}

export function useEstablishment(id: string | null | undefined) {
  return useQuery({
    queryKey: ["establishment", id],
    queryFn: () => apiFetch<Establishment>(`/api/establishments/${id}`),
    enabled: Boolean(id),
  });
}

export function useMenu(establishmentId: string | null | undefined) {
  return useQuery({
    queryKey: ["menu", establishmentId],
    queryFn: async () => {
      const [categories, products] = await Promise.all([
        apiFetch<Category[]>(`/api/menu/${establishmentId}`),
        apiFetch<Product[]>(`/api/menu/${establishmentId}/products`),
      ]);
      return { categories, products };
    },
    enabled: Boolean(establishmentId),
  });
}

export function useCombos(establishmentId: string | null | undefined) {
  return useQuery({
    queryKey: ["combos", establishmentId],
    queryFn: () => apiFetch<Combo[]>(`/api/combos?establishmentId=${establishmentId}`),
    enabled: Boolean(establishmentId),
  });
}

export function useOrders(establishmentId: string | null | undefined) {
  return useQuery({
    queryKey: ["orders", establishmentId],
    queryFn: () => apiFetch<Order[]>(`/api/orders?establishmentId=${establishmentId}`),
    enabled: Boolean(establishmentId),
    refetchInterval: 10_000,
  });
}

export function useCustomers(establishmentId: string | null | undefined) {
  return useQuery({
    queryKey: ["customers", establishmentId],
    queryFn: () => apiFetch<Customer[]>(`/api/customers?establishmentId=${establishmentId}`),
    enabled: Boolean(establishmentId),
  });
}

export function useCoupons(establishmentId: string | null | undefined) {
  return useQuery({
    queryKey: ["coupons", establishmentId],
    queryFn: () => apiFetch<Coupon[]>(`/api/coupons?establishmentId=${establishmentId}`),
    enabled: Boolean(establishmentId),
  });
}

export function useTheme(establishmentId: string | null | undefined) {
  return useQuery({
    queryKey: ["theme", establishmentId],
    queryFn: () => apiFetch<Theme>(`/api/theme/${establishmentId}`),
    enabled: Boolean(establishmentId),
  });
}

export function usePlans() {
  return useQuery({
    queryKey: ["plans"],
    queryFn: () => apiFetch<Plan[]>("/api/plans"),
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => apiFetch<AdminStats>("/api/admin/stats"),
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: () => apiFetch<User[]>("/api/admin/users"),
  });
}

export function useAdminEstablishments() {
  return useQuery({
    queryKey: ["admin-establishments"],
    queryFn: () => apiFetch<Establishment[]>("/api/admin/establishments"),
  });
}

export function usePublicMenu(slug: string) {
  return useQuery({
    queryKey: ["public-menu", slug],
    queryFn: () =>
      apiFetch<{ establishment: Establishment; categories: (Category & { products: Product[] })[]; combos: Combo[]; theme: Theme }>(
        `/api/public/${slug}`,
      ),
    enabled: Boolean(slug),
    retry: 1,
  });
}

export function invalidateMenu(client: QueryClient, establishmentId: string) {
  void client.invalidateQueries({ queryKey: ["menu", establishmentId] });
  void client.invalidateQueries({ queryKey: ["combos", establishmentId] });
  void client.invalidateQueries({ queryKey: ["establishment", establishmentId] });
}

// ── Mutations ──

export function useCreateEstablishment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Establishment>) => apiPost<Establishment>("/api/establishments", input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["establishments"] }),
  });
}

export function useUpdateEstablishment(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<Establishment>) => apiPatch<Establishment>(`/api/establishments/${id}`, patch),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["establishment", id] });
      void client.invalidateQueries({ queryKey: ["establishments"] });
      void client.invalidateQueries({ queryKey: ["menu", id] });
    },
  });
}

export function useCreateCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { establishmentId: string; name: string; emoji?: string }) =>
      apiPost<Category>("/api/categories", input),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["menu", v.establishmentId] }),
  });
}

export function useUpdateCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, establishmentId, ...patch }: { id: string; establishmentId: string; name?: string; emoji?: string }) =>
      apiPatch<Category>(`/api/categories/${id}`, { establishmentId, ...patch }),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["menu", v.establishmentId] }),
  });
}

export function useDeleteCategory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, establishmentId }: { id: string; establishmentId: string }) =>
      apiDelete<{ deleted: boolean }>(`/api/categories/${id}`, { establishmentId }),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["menu", v.establishmentId] }),
  });
}

export function useReorderCategories() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ establishmentId, ids }: { establishmentId: string; ids: string[] }) =>
      apiPost(`/api/categories/reorder`, { establishmentId, ids }),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["menu", v.establishmentId] }),
  });
}

export function useCreateProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Product> & { establishmentId: string }) => apiPost<Product>("/api/products", input),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["menu", v.establishmentId] }),
  });
}

export function useUpdateProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Product> & { establishmentId: string; id: string }) => {
      const { id, ...rest } = input;
      return apiPatch<Product>(`/api/products/${id}`, rest);
    },
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["menu", v.establishmentId] }),
  });
}

export function useDeleteProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, establishmentId }: { id: string; establishmentId: string }) =>
      apiDelete<{ deleted: boolean }>(`/api/products/${id}`, { establishmentId }),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["menu", v.establishmentId] }),
  });
}

export function useDuplicateProduct() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, establishmentId }: { id: string; establishmentId: string }) =>
      apiPost<Product>(`/api/products/${id}/duplicate`, { establishmentId }),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["menu", v.establishmentId] }),
  });
}

export function useReorderProducts() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ establishmentId, ids }: { establishmentId: string; ids: string[] }) =>
      apiPost(`/api/products/reorder`, { establishmentId, ids }),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["menu", v.establishmentId] }),
  });
}

export function useSaveCombo() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Combo> & { establishmentId: string }) => {
      if (input.id) {
        const { id, ...rest } = input;
        return apiPatch<Combo>(`/api/combos/${id}`, rest);
      }
      return apiPost<Combo>("/api/combos", input);
    },
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["combos", v.establishmentId] }),
  });
}

export function useDeleteCombo() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, establishmentId }: { id: string; establishmentId: string }) =>
      apiDelete<{ deleted: boolean }>(`/api/combos/${id}`, { establishmentId }),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["combos", v.establishmentId] }),
  });
}

export function useCreateOrder() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: unknown) => apiPost<Order>("/api/orders", input),
    onSuccess: (_d, v) => {
      const estId = (v as { establishmentId?: string }).establishmentId;
      if (estId) void client.invalidateQueries({ queryKey: ["orders", estId] });
    },
  });
}

export function useUpdateOrderStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, establishmentId, status }: { id: string; establishmentId: string; status: OrderStatus }) =>
      apiPatch<Order>(`/api/orders/${id}/status`, { establishmentId, status }),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["orders", v.establishmentId] }),
  });
}

export function useSaveCoupon() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<Coupon> & { establishmentId: string }) => {
      if (input.id) {
        const { id, ...rest } = input;
        return apiPatch<Coupon>(`/api/coupons/${id}`, rest);
      }
      return apiPost<Coupon>("/api/coupons", input);
    },
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["coupons", v.establishmentId] }),
  });
}

export function useDeleteCoupon() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, establishmentId }: { id: string; establishmentId: string }) =>
      apiDelete<{ deleted: boolean }>(`/api/coupons/${id}`, { establishmentId }),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["coupons", v.establishmentId] }),
  });
}

export function useSaveTheme() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ establishmentId, theme }: { establishmentId: string; theme: Partial<Theme> }) =>
      apiPut<Theme>(`/api/theme/${establishmentId}`, theme),
    onSuccess: (_d, v) => void client.invalidateQueries({ queryKey: ["theme", v.establishmentId] }),
  });
}

export function usePlatformSettings() {
  return useQuery({
    queryKey: ["platform-settings"],
    queryFn: () => apiFetch<PlatformSettings>("/api/admin/settings"),
  });
}

export function useSavePlatformSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (settings: PlatformSettings) => apiPut<PlatformSettings>("/api/admin/settings", settings),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["platform-settings"] }),
  });
}

export function useAdminUpdateUser() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; status?: "active" | "blocked"; role?: "owner" | "super_admin" }) =>
      apiPatch<User>("/api/admin/users", input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["admin-users"] });
      void client.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });
}

export function useAdminUpdateEstablishment() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; status: "active" | "blocked" | "draft" }) =>
      apiPatch<Establishment>("/api/admin/establishments", input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["admin-establishments"] });
      void client.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });
}

export function useAdminSavePlan() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (plan: Plan) => apiPut<Plan>("/api/admin/plans", plan),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["plans"] }),
  });
}