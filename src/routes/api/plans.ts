import { createAPIFileRoute } from "@tanstack/react-start/api";
import { okResponse } from "@/lib/api";
import { listPlans } from "@/lib/data";

export const APIRoute = createAPIFileRoute("/api/plans")({
  GET: async () => {
    const { data } = await listPlans();
    return okResponse(data ?? []);
  },
});