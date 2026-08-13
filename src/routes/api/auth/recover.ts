import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, rateLimit } from "@/lib/api";
import { requestPasswordReset } from "@/lib/auth";

export const APIRoute = createAPIFileRoute("/api/auth/recover")({
  POST: async ({ request }) => {
    if (!rateLimit(request, 5, 60_000)) return errorResponse("Muitas tentativas. Aguarde um instante.", 429);
    const body = (await request.json().catch(() => null)) as { email?: string } | null;
    if (!body?.email) return errorResponse("Informe seu e-mail");
    const result = await requestPasswordReset(body.email);
    if (!result.ok) return errorResponse(result.error ?? "Falha ao solicitar redefinição");
    // Modo local não envia e-mail: devolve o token para o fluxo de reset funcionar em desenvolvimento.
    return okResponse({ message: "Enviamos um link para redefinir sua senha.", token: result.token ?? null });
  },
});