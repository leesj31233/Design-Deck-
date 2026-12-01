import { ingestAuthorized } from "@/lib/paperflow/intel/ingest-auth";
import { PUT_HEADERS, blobDelete, blobPdfEnabled, blobPresign } from "@/lib/paperflow/cloud/blob-pdf";

export const runtime = "nodejs";

/**
 * Owner tools (ingest token): a round trip through the private PDF store with presigned URLs, as the browser
 * makes it (PUT, GET, DELETE of a tiny test file). With ?urls=1 it returns a PUT and a GET URL for the same
 * test file, so the browser side (CORS) can be checked too. Reports statuses only.
 */
export async function GET(request: Request) {
  if (!ingestAuthorized(request)) return Response.json({ error: "unauthorized" }, { status: 401 });
  if (!blobPdfEnabled()) return Response.json({ error: "store not configured" }, { status: 503 });
  const key = "probe/store-check.pdf", body = "%PDF-1.4\n% store check\n";
  if (new URL(request.url).searchParams.get("urls")) return Response.json({ put: await blobPresign("put", key, 300, 1024), get: await blobPresign("get", key, 300), headers: { ...PUT_HEADERS, "Content-Type": "application/pdf" } });
  const put = await fetch(await blobPresign("put", key, 120, 1024), { method: "PUT", body, headers: { ...PUT_HEADERS, "Content-Type": "application/pdf" } });
  const putText = put.ok ? "" : (await put.text()).slice(0, 300);
  const got = await fetch(await blobPresign("get", key, 120), { cache: "no-store" });
  const same = got.ok && (await got.text()) === body;
  const tooBig = await fetch(await blobPresign("put", "probe/too-big.pdf", 120, 8), { method: "PUT", body, headers: { ...PUT_HEADERS, "Content-Type": "application/pdf" } });
  const plain = await fetch(`https://${(process.env.BLOB_READ_WRITE_TOKEN ?? "").split("_")[3]}.private.blob.vercel-storage.com/${key}`, { cache: "no-store" });
  const deleted = await blobDelete(key);
  return Response.json({ put: put.status, putText, get: got.status, same, oversizeRejected: !tooBig.ok, unsignedGet: plain.status, deleted });
}
