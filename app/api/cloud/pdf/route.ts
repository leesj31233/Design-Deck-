import { adminClient, currentUser } from "@/lib/paperflow/cloud/server";
import { isR2Path, presign, r2Delete, r2Enabled, r2Key } from "@/lib/paperflow/cloud/r2";

/**
 * A signed-in reader's own PDF in Cloudflare R2: GET gives a short-lived download URL, DELETE removes the file.
 * The object key is always derived from the signed-in user, so nobody reaches another account's file.
 */
async function target(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return { error: Response.json({ error: "이 사이트에서만 사용할 수 있습니다." }, { status: 403 }) };
  if (!r2Enabled()) return { error: Response.json({ error: "R2가 설정되지 않았습니다." }, { status: 503 }) };
  const user = await currentUser();
  if (!user) return { error: Response.json({ error: "로그인이 필요합니다." }, { status: 401 }) };
  const documentId = new URL(request.url).searchParams.get("documentId") ?? "";
  if (!/^[a-f0-9]{64}$/.test(documentId)) return { error: Response.json({ error: "문서 정보가 올바르지 않습니다." }, { status: 400 }) };
  return { key: r2Key(user.id, documentId), userId: user.id, documentId };
}

export async function GET(request: Request) {
  const found = await target(request);
  if ("error" in found) return found.error;
  // Only a paper this account lists with an R2 copy.
  const { data } = await adminClient()?.from("documents").select("storage_path").eq("user_id", found.userId).eq("id", found.documentId).maybeSingle() ?? { data: null };
  if (!isR2Path(data?.storage_path as string | null)) return Response.json({ error: "계정에 이 PDF가 없습니다." }, { status: 404 });
  return Response.json({ url: presign("GET", found.key, 300) }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request) {
  const found = await target(request);
  if ("error" in found) return found.error;
  return (await r2Delete(found.key)) ? Response.json({ ok: true }) : Response.json({ error: "삭제하지 못했습니다." }, { status: 502 });
}
