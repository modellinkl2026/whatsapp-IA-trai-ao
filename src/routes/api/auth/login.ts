import { createAPIFileRoute } from "@tanstack/react-start/api";
import { json, errorResponse, rateLimit } from "@/lib/api";
import { signIn, createSessionToken, sessionCookie, supabaseSessionCookies } from "@/lib/auth";

export const APIRoute = createAPIFileRoute("/api/auth/login")({
  POST: async ({ request }) => {
    if (!rateLimit(request, 10, 60_000)) return errorResponse("Muitas tentativas. Tente novamente em instantes.", 429);
    const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
    if (!body?.email || !body.password) return errorResponse("Informe e-mail e senha");
    const { user, error, session } = await signIn(body.email, body.password);
    if (error || !user) return errorResponse(error ?? "Falha no login", 401);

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