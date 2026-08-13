import { createAPIFileRoute } from "@tanstack/react-start/api";
import { errorResponse, okResponse, requireOwner, rateLimit } from "@/lib/api";
import { isSupabase } from "@/lib/data";
import { uploadImage } from "@/lib/data/supabase";
import fs from "node:fs";
import path from "node:path";
import { uid } from "@/lib/format";

const MAX_SIZE = 4 * 1024 * 1024;

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

export const APIRoute = createAPIFileRoute("/api/uploads")({
  POST: async ({ request }) => {
    if (!rateLimit(request, 20, 60_000)) return errorResponse("Muitos uploads. Aguarde um instante.", 429);
    const user = await requireOwner(request);
    if (!user) return errorResponse("Não autorizado", 401);

    const body = (await request.json().catch(() => null)) as { dataUrl?: string; scope?: string } | null;
    if (!body?.dataUrl || !body.dataUrl.startsWith("data:")) return errorResponse("Imagem inválida");

    const meta = body.dataUrl.match(/^data:([^;]+);base64,(.*)$/s);
    if (!meta) return errorResponse("Formato não suportado");
    const mime = meta[1];
    const ext = MIME_EXT[mime];
    if (!ext) return errorResponse("Formato não suportado (use JPG, PNG, WEBP ou GIF)");
    const buffer = Buffer.from(meta[2], "base64");
    if (buffer.byteLength > MAX_SIZE) return errorResponse("Imagem muito grande (máx. 4MB)");

    const filename = `${uid()}.${ext}`;
    if (isSupabase) {
      const url = await uploadImage(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength), `media/${filename}`, mime);
      return okResponse({ url });
    }

    const dir = path.join(process.cwd(), ".data", "uploads");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, filename), buffer);
    return okResponse({ url: `/api/uploads/${filename}` });
  },
});