import type { SupabaseClient } from "@supabase/supabase-js";
import { adminClient } from "@/lib/paperflow/cloud/server";
import { ingestAuthorized } from "@/lib/paperflow/intel/ingest-auth";

export const runtime = "nodejs";
export const maxDuration = 60;

type Entry = { path: string; size: number };

/** Every file under a folder of a bucket, with its size (folders come back without metadata). */
async function walk(admin: SupabaseClient, bucket: string, prefix = "", out: Entry[] = [], depth = 0): Promise<Entry[]> {
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await admin.storage.from(bucket).list(prefix, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(`${bucket}/${prefix}: ${error.message}`);
    for (const item of data ?? []) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null && depth < 4) await walk(admin, bucket, path, out, depth + 1);
      else out.push({ path, size: Number((item.metadata as { size?: number } | null)?.size ?? 0) });
    }
    if (!data || data.length < 1000) return out;
  }
}

/**
 * Storage use per bucket (owner tools only, ingest token). With ?prune=covers it removes NAYSOR News cover
 * files that are no longer current: covers/<id>.<v>.webp whose <v> is not the one covers/index.json names.
 * They are derived copies; the current cover of every item stays.
 */
export async function POST(request: Request) {
  if (!ingestAuthorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  const admin = adminClient();
  if (!admin) return Response.json({ error: "server not configured" }, { status: 503 });
  try {
    const url = new URL(request.url), { data: buckets, error } = await admin.storage.listBuckets();
    if (error) throw new Error(error.message);
    const usage: Record<string, { files: number; bytes: number; top?: Record<string, number> }> = {};
    let stale: string[] = [];
    for (const bucket of buckets ?? []) {
      const files = await walk(admin, bucket.name), top: Record<string, number> = {};
      for (const file of files) { const head = file.path.split("/")[0]; top[head] = (top[head] ?? 0) + file.size; }
      usage[bucket.name] = { files: files.length, bytes: files.reduce((sum, file) => sum + file.size, 0), top: Object.keys(top).length <= 12 ? top : undefined };
      if (bucket.name === "naysor-news") {
        const { data } = await admin.storage.from("naysor-news").download("covers/index.json");
        const index: Record<string, string> = data ? JSON.parse(await data.text()) : {};
        if (Object.keys(index).length) stale = files.map(file => file.path).filter(path => { const m = /^covers\/(.+)\.([^.]+)\.webp$/.exec(path); return m ? index[m[1]] !== m[2] : false; });
      }
    }
    let removed = 0;
    if (url.searchParams.get("prune") === "covers") {
      for (let at = 0; at < stale.length; at += 500) { const { error: failed } = await admin.storage.from("naysor-news").remove(stale.slice(at, at + 500)); if (failed) throw new Error(failed.message); removed += Math.min(500, stale.length - at); }
    }
    return Response.json({ usage, staleCovers: stale.length, removed });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "storage check failed" }, { status: 502 }); }
}
