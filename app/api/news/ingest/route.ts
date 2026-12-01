import { ingestAuthorized } from "@/lib/paperflow/intel/ingest-auth";
import { forwardToNews } from "@/lib/paperflow/news/forward";
import { blobEnabled } from "@/lib/paperflow/news/blob";
import { rebuildDelta, receive } from "@/lib/paperflow/news/store";

export const runtime = "nodejs";
export const maxDuration = 60;
/** Vercel takes request bodies up to 4.5 MB. */
const LIMIT = 4_400_000;

/**
 * NAYSOR News' own delivery point (no Supabase): the research routine posts a pack (INTEL_INGEST_TOKEN); it is
 * kept as delivered, then the public delta the page reads is rebuilt. ?rebuild=1 with an empty body only rebuilds.
 */
export async function POST(request: Request) {
  // PAPERFLOW passes the call to NAYSOR News, which checks the token itself.
  const forwarded = await forwardToNews(request);
  if (forwarded) return forwarded;
  if (!ingestAuthorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  if (!blobEnabled()) return Response.json({ error: "store not configured" }, { status: 503 });
  const url = new URL(request.url), body = await request.text();
  if (body.length > LIMIT) return Response.json({ error: "pack too large (split it)" }, { status: 413 });
  try {
    let received: { items: number; briefs: number } | null = null;
    if (!(url.searchParams.get("rebuild") === "1" && !body.trim())) { const { pack } = await receive(body); received = { items: pack.items.length, briefs: pack.briefs?.length ?? 0 }; }
    const delta = await rebuildDelta(url.origin);
    return Response.json({ ok: true, ...received, delta: { version: delta.version, items: delta.items } });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "ingest failed" }, { status: 400 }); }
}
