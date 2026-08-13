import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireSuperAdmin } from "@/lib/api";
import { listUsers, updateUser } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/admin/users")({
  GET: async ({ request }) => {
    const admin = await requireSuperAdmin(request);
    if (!admin) return errorResponse("Não autorizado", 401);
    const { data } = await listUsers();
    return okResponse(data ?? []);
  },
  PATCH: async ({ request }) => {
    const admin = await requireSuperAdmin(request);
    if (!admin) return errorResponse("Não autorizado", 401);
    const body = (await request.json().catch(() => null)) as { id?: string; status?: "active" | "blocked"; role?: "owner" | "super_admin" } | null;
    if (!body?.id) return errorResponse("Dados incompletos");
    if (body.id === admin.id && body.status === "blocked") return errorResponse("Você não pode bloquear a si mesmo");
    const patch: Record<string, string> = {};
    if (body.status) patch.status = body.status;
    if (body.role) patch.role = body.role;
    const { data, error } = await updateUser(body.id, patch as never);
    if (error || !data) return errorResponse(error?.message ?? "Usuário não encontrado", 404);
    return okResponse(data);
  },
});