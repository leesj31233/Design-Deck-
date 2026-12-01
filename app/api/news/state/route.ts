import { ingestAuthorized } from "@/lib/paperflow/intel/ingest-auth";
import { blobEnabled } from "@/lib/paperflow/news/blob";
import { routineState } from "@/lib/paperflow/news/store";

export const runtime = "nodejs";
export const maxDuration = 60;

/** What the research routine reads before a run (same shape as /api/intel/state; ?full=<id>,brief:<id>,…). */
export async function GET(request: Request) {
  if (!ingestAuthorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  if (!blobEnabled()) return Response.json({ error: "store not configured" }, { status: 503 });
  const url = new URL(request.url);
  const full = (url.searchParams.get("full") ?? "").split(",").map(id => id.trim()).filter(id => /^(brief:)?[\w.:-]{1,120}$/.test(id)).slice(0, 40);
  try { return Response.json(await routineState(url.origin, full)); }
  catch (error) { return Response.json({ error: error instanceof Error ? error.message : "state failed" }, { status: 502 }); }
}
