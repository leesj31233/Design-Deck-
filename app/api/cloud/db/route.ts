import { currentUser } from "@/lib/paperflow/cloud/server";
import { runQuery, scopeQuery } from "@/lib/paperflow/cloud/sql";
import type { Query } from "@/lib/paperflow/cloud/query";

/**
 * The browser's database access (sync of papers, marks, notes, translations). The browser sends a
 * query description; it runs limited to the signed-in account's own rows (cloud/sql.ts scopeQuery).
 */
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ data: null, error: { message: "이 사이트에서만 사용할 수 있습니다." } }, { status: 403 });
  const user = await currentUser();
  if (!user) return Response.json({ data: null, error: { message: "로그인이 필요합니다.", code: "auth" } }, { status: 401 });
  let query: Query;
  try { query = await request.json(); } catch { return Response.json({ data: null, error: { message: "잘못된 요청입니다." } }, { status: 400 }); }
  if (!query || typeof query.table !== "string" || !Array.isArray(query.filters ?? [])) return Response.json({ data: null, error: { message: "잘못된 요청입니다." } }, { status: 400 });
  try { return Response.json(await runQuery(scopeQuery({ ...query, filters: query.filters ?? [] }, user.id))); }
  catch (error) {
    console.error("cloud/db", query.table, query.action, error);
    return Response.json({ data: null, error: { message: error instanceof Error ? error.message : "query failed" } }, { status: 400 });
  }
}
