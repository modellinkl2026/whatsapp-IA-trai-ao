import { createClient } from "@supabase/supabase-js";

export const IS_SUPABASE = Boolean(
  typeof process !== "undefined" && process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY,
);

const url = process.env.SUPABASE_URL ?? "";
const anonKey = process.env.SUPABASE_ANON_KEY ?? "";

export const supabase = createClient(url, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export async function uploadImage(file: ArrayBuffer, path: string, contentType: string): Promise<string> {
  const { error } = await supabase.storage
    .from("media")
    .upload(path, file, { contentType, upsert: true });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteImage(path: string) {
  await supabase.storage.from("media").remove([path]);
}

export function imageKeyFromUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.origin.includes("supabase")) return u.pathname.replace("/storage/v1/object/public/media/", "");
  } catch {
    /* noop */
  }
  return null;
}