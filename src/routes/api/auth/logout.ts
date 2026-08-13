import { createAPIFileRoute } from "@tanstack/react-start/api";
import { json } from "@/lib/api";
import { signOut, clearSessionCookie, clearSupabaseCookies } from "@/lib/auth";

export const APIRoute = createAPIFileRoute("/api/auth/logout")({
  POST: async ({ request }) => {
    await signOut(request);
    const cookies = clearSupabaseCookies();
    cookies.push(clearSessionCookie());
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "content-type": "application/json", "set-cookie": cookies.join(", ") },
    });
  },
});