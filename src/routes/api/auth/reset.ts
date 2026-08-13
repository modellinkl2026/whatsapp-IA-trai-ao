import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, rateLimit } from "@/lib/api";
import { resetPassword } from "@/lib/auth";

export const APIRoute = createAPIFileRoute("/api/auth/reset")({
  POST: async ({ request }) => {
    if (!rateLimit(request, 10, 60_000)) return errorResponse("Muitas tentativas. Aguarde um instante.", 429);
    const body = (await request.json().catch(() => null)) as { token?: string; password?: string } | null;
    if (!body?.token || !body.password) return errorResponse("Dados incompletos");
    const result = await resetPassword(body.token, body.password);
    if (!result.ok) return errorResponse(result.error ?? "Falha ao redefinir senha");
    return okResponse({ message: "Senha redefinida com sucesso." });
  },
});