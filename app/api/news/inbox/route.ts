import { ingestAuthorized } from "@/lib/paperflow/intel/ingest-auth";
import { blobEnabled, listBlobs } from "@/lib/paperflow/news/blob";

export const runtime = "nodejs";

/** The delivered packs (owner's computer catching up): their unlisted addresses, oldest first. ?since=<ISO>. */
export async function GET(request: Request) {
  if (!ingestAuthorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  if (!blobEnabled()) return Response.json({ error: "store not configured" }, { status: 503 });
  const since = new URL(request.url).searchParams.get("since") ?? "";
  const packs = (await listBlobs("inbox/")).filter(entry => entry.uploadedAt > since).sort((a, b) => a.uploadedAt.localeCompare(b.uploadedAt));
  return Response.json({ packs: packs.map(({ url, pathname, size, uploadedAt }) => ({ url, pathname, size, uploadedAt })) });
}
