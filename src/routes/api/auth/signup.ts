import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, rateLimit } from "@/lib/api";
import { signUp, createSessionToken, sessionCookie, supabaseSessionCookies } from "@/lib/auth";

export const APIRoute = createAPIFileRoute("/api/auth/signup")({
  POST: async ({ request }) => {
    if (!rateLimit(request, 10, 60_000)) return errorResponse("Muitas tentativas. Tente novamente em instantes.", 429);
    const body = (await request.json().catch(() => null)) as { name?: string; email?: string; password?: string } | null;
    if (!body?.name?.trim() || !body.email || !body.password) return errorResponse("Preencha nome, e-mail e senha");
    const { user, error, session } = await signUp(body.name.trim(), body.email, body.password);
    if (error || !user) return errorResponse(error ?? "Falha no cadastro", 400);

    const headers: Record<string, string> = { "content-type": "application/json; charset=utf-8" };
    if (session) {
      const [a, r] = supabaseSessionCookies(session);
      headers["set-cookie"] = `${a}, ${r}`;
    } else {
      const token = await createSessionToken(user.id);
      headers["set-cookie"] = sessionCookie(token);
    }
    return new Response(JSON.stringify({ ok: true, user }), { status: 200, headers });
  },
});