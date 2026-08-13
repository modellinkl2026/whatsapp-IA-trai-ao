import { createAPIFileRoute } from "@tanstack/react-start/api";
import fs from "node:fs";
import path from "node:path";

const EXT_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
};

export const APIRoute = createAPIFileRoute("/api/uploads/$file")({
  GET: async ({ params }) => {
    const name = params.file.replace(/[^a-zA-Z0-9.-]/g, "");
    if (!name || name.includes("..")) return new Response("Not found", { status: 404 });
    const ext = name.split(".").pop() ?? "";
    const mime = EXT_MIME[ext] ?? "application/octet-stream";
    try {
      const buffer = fs.readFileSync(path.join(process.cwd(), ".data", "uploads", name));
      return new Response(new Uint8Array(buffer), {
        status: 200,
        headers: { "content-type": mime, "cache-control": "public, max-age=31536000, immutable" },
      });
    } catch {
      return new Response("Not found", { status: 404 });
    }
  },
});