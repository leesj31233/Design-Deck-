import { adminClient, currentUser } from "@/lib/paperflow/cloud/server";
import { isR2Path, presign, r2Delete, r2Enabled, r2Key } from "@/lib/paperflow/cloud/r2";
import { blobDelete, blobKey, blobPdfEnabled, blobPresign, isBlobPath } from "@/lib/paperflow/cloud/blob-pdf";

/**
 * A signed-in reader's own PDF outside Supabase (the private Vercel Blob store, or Cloudflare R2): GET gives a
 * short-lived download URL, DELETE removes the file. The key is always derived from the signed-in user, so nobody
 * reaches another account's file.
 */
async function target(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return { error: Response.json({ error: "이 사이트에서만 사용할 수 있습니다." }, { status: 403 }) };
  if (!blobPdfEnabled() && !r2Enabled()) return { error: Response.json({ error: "PDF 저장소가 설정되지 않았습니다." }, { status: 503 }) };
  const user = await currentUser();
  if (!user) return { error: Response.json({ error: "로그인이 필요합니다." }, { status: 401 }) };
  const documentId = new URL(request.url).searchParams.get("documentId") ?? "";
  if (!/^[a-f0-9]{64}$/.test(documentId)) return { error: Response.json({ error: "문서 정보가 올바르지 않습니다." }, { status: 400 }) };
  return { userId: user.id, documentId };
}

export async function GET(request: Request) {
  const found = await target(request);
  if ("error" in found) return found.error;
  // Only a paper this account lists with a copy in one of these stores.
  const { data } = await adminClient()?.from("documents").select("storage_path").eq("user_id", found.userId).eq("id", found.documentId).maybeSingle() ?? { data: null };
  const path = data?.storage_path as string | null;
  try {
    if (isBlobPath(path) && blobPdfEnabled()) return Response.json({ url: await blobPresign("get", blobKey(found.userId, found.documentId), 300) }, { headers: { "Cache-Control": "no-store" } });
    if (isR2Path(path) && r2Enabled()) return Response.json({ url: presign("GET", r2Key(found.userId, found.documentId), 300) }, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "다운로드 주소를 만들지 못했습니다." }, { status: 502 }); }
  return Response.json({ error: "계정에 이 PDF가 없습니다." }, { status: 404 });
}

export async function DELETE(request: Request) {
  const found = await target(request);
  if ("error" in found) return found.error;
  const done = await Promise.all([
    blobPdfEnabled() ? blobDelete(blobKey(found.userId, found.documentId)).catch(() => false) : true,
    r2Enabled() ? r2Delete(r2Key(found.userId, found.documentId)).catch(() => false) : true
  ]);
  return done.every(Boolean) ? Response.json({ ok: true }) : Response.json({ error: "삭제하지 못했습니다." }, { status: 502 });
}
