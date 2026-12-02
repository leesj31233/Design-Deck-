import { AuthError, resetLink, resetPassword, sessionUser, setPassword, signIn, signOut, signUp } from "@/lib/paperflow/cloud/auth";
import { accountsReady, currentUser, isAdmin } from "@/lib/paperflow/cloud/server";
import { ingestAuthorized } from "@/lib/paperflow/intel/ingest-auth";

/**
 * PAPERFLOW accounts: POST /api/auth/signup | signin | signout | password | reset | reset-link,
 * GET /api/auth/session. Sessions are a signed, http-only cookie (lib/paperflow/cloud/session-token.ts).
 */
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
const sameSite = (request: Request) => { const origin = request.headers.get("origin"); return !origin || origin === new URL(request.url).origin; };

export async function GET(_request: Request, { params }: { params: Promise<{ action: string }> }) {
  if ((await params).action !== "session") return json({ error: "없는 요청입니다." }, 404);
  if (!accountsReady()) return json({ enabled: false, user: null });
  return json({ enabled: true, user: await sessionUser().catch(() => null) });
}

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const action = (await params).action;
  if (!accountsReady()) return json({ error: "계정 서버가 아직 설정되지 않았습니다." }, 503);
  // reset-link may come from the owner's routine (bearer token); everything else only from this site.
  if (action !== "reset-link" && !sameSite(request)) return json({ error: "이 사이트에서만 사용할 수 있습니다." }, 403);
  let body: Record<string, unknown> = {};
  try { body = await request.json(); } catch { /* signout has no body */ }
  try {
    switch (action) {
      case "signup": return json({ user: await signUp(body.email, body.password) });
      case "signin": return json({ user: await signIn(body.email, body.password) });
      case "signout": await signOut(); return json({ ok: true });
      case "password": {
        const user = await currentUser();
        if (!user) return json({ error: "로그인이 필요합니다." }, 401);
        return json({ user: await setPassword(user.id, body.password) });
      }
      case "reset": return json({ user: await resetPassword(body.token, body.password) });
      case "reset-link": {
        // An administrator (signed in) or the owner's bearer token: a one-time link to set a password.
        if (!ingestAuthorized(request) && !(sameSite(request) && await isAdmin(await currentUser()))) return json({ error: "관리자만 만들 수 있습니다." }, 403);
        return json({ link: await resetLink(new URL(request.url).origin, body.email) });
      }
      default: return json({ error: "없는 요청입니다." }, 404);
    }
  } catch (error) {
    if (error instanceof AuthError) return json({ error: error.message }, error.status);
    console.error("auth", action, error);
    return json({ error: "요청을 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요." }, 500);
  }
}
