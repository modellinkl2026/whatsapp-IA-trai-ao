export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  const payload = (await res.json().catch(() => ({ ok: false, error: "Erro de rede" }))) as {
    ok?: boolean;
    data?: T;
    error?: string;
  };
  if (!res.ok || !payload.ok) throw new Error(payload.error ?? `Erro ${res.status}`);
  return payload.data as T;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, { method: "POST", body: JSON.stringify(body) });
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, { method: "PATCH", body: JSON.stringify(body) });
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  return apiFetch<T>(path, { method: "PUT", body: JSON.stringify(body) });
}

export async function apiDelete<T>(path: string, body?: unknown): Promise<T> {
  return apiFetch<T>(path, { method: "DELETE", body: body ? JSON.stringify(body) : undefined });
}

export async function uploadImage(dataUrl: string): Promise<string> {
  const { url } = await apiPost<{ url: string }>("/api/uploads", { dataUrl });
  return url;
}