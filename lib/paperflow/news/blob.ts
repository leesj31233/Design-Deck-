/**
 * Vercel Blob over its HTTP API (the same calls @vercel/blob makes), for NAYSOR News' own store. The store's
 * read-write token comes from the environment (BLOB_READ_WRITE_TOKEN, set by Vercel when the store is linked).
 * The store is public: what must stay unlisted (delivered packs with NAYSOR's internal sections) is written
 * under a random suffix, so its address cannot be guessed and only a token holder can list it.
 */
const API = "https://vercel.com/api/blob";
const token = () => process.env.BLOB_READ_WRITE_TOKEN ?? "";
/** vercel_blob_rw_<storeId>_<secret> */
const storeId = () => token().split("_")[3] ?? "";
// Only on the News deployment: elsewhere (PAPERFLOW) the connected store is the private PDF store.
export const blobEnabled = () => Boolean(storeId()) && process.env.NAYSOR_NEWS_ONLY === "1";
/** Where the store's public files are served from. */
export const blobBase = () => storeId() ? `https://${storeId().toLowerCase()}.public.blob.vercel-storage.com` : "";

export type BlobEntry = { url: string; pathname: string; size: number; uploadedAt: string };
const headers = (extra: Record<string, string> = {}) => ({ authorization: `Bearer ${token()}`, "x-api-version": "12", "x-vercel-blob-store-id": storeId(), ...extra });

async function call<T>(path: string, init: RequestInit): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(`${API}${path}`, init);
    if (response.ok) return await response.json() as T;
    if ((response.status === 429 || response.status >= 500) && attempt < 3) { await new Promise(done => setTimeout(done, 800 * (attempt + 1))); continue; }
    throw new Error(`blob ${init.method} ${response.status}: ${(await response.text()).slice(0, 200)}`);
  }
}

export async function putBlob(pathname: string, body: string | Uint8Array, options: { contentType: string; random?: boolean; maxAge?: number }) {
  const result = await call<{ url: string; pathname: string }>(`/?${new URLSearchParams({ pathname })}`, {
    method: "PUT", body: typeof body === "string" ? body : Buffer.from(body),
    headers: headers({ "x-content-type": options.contentType, "x-add-random-suffix": options.random ? "1" : "0", "x-allow-overwrite": "1", "x-cache-control-max-age": String(options.maxAge ?? 31_536_000) })
  });
  return result;
}

export async function listBlobs(prefix: string): Promise<BlobEntry[]> {
  const out: BlobEntry[] = [];
  let cursor: string | undefined;
  do {
    const params = new URLSearchParams({ prefix, limit: "1000" });
    if (cursor) params.set("cursor", cursor);
    const page = await call<{ blobs: BlobEntry[]; cursor?: string; hasMore: boolean }>(`?${params}`, { method: "GET", headers: headers() });
    out.push(...page.blobs); cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

export async function deleteBlobs(urls: string[]) {
  for (let at = 0; at < urls.length; at += 500) await call(`/delete`, { method: "POST", headers: headers({ "content-type": "application/json" }), body: JSON.stringify({ urls: urls.slice(at, at + 500) }) });
}

/** A public file's content (fresh: the CDN copy of an overwritten path may lag). */
export async function readBlobJson<T>(url: string): Promise<T> {
  const response = await fetch(`${url}${url.includes("?") ? "&" : "?"}fresh=${Date.now()}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`blob read ${response.status}`);
  return await response.json() as T;
}
