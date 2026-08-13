import { createAPIFileRoute } from "@tanstack/react-start/api";
import { okResponse } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";

export const APIRoute = createAPIFileRoute("/api/auth/me")({
  GET: async ({ request }) => {
    const user = await getSessionUser(request);
    return okResponse(user);
  },
});