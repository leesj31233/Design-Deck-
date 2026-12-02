import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, sessionsEnabled, verifyToken } from "@/lib/paperflow/cloud/session-token";

const accountsOn = () => process.env.NEXT_PUBLIC_PAPERFLOW_CLOUD === "1" && sessionsEnabled();
const adminEmails = () => (process.env.PAPERFLOW_OWNER_EMAILS ?? "").split(",").map(item => item.trim().toLowerCase()).filter(Boolean);

/**
 * The account gate. With cloud accounts configured, the library and reader open only after sign-in:
 * everyone else lands on /login, and a signed-in visitor to /login goes straight to the library.
 * The AI routes (translation, guide, concept) answer signed-in readers only, so nobody else can
 * spend the model budget.
 * The session is PAPERFLOW's own signed cookie (checked here without a database call). Without
 * accounts configured nothing is gated.
 */
export async function proxy(request: NextRequest) {
  // NAYSOR News (its own address): open to everyone, no account. Its front page is /news; the app's other
  // pages are not part of it. NAYSOR_NEWS_ONLY=1 marks the separate Vercel project that serves News alone
  // (no PAPERFLOW keys there), so its preview addresses are locked to News as well.
  if (process.env.NAYSOR_NEWS_ONLY === "1" || request.headers.get("host")?.startsWith("naysor-news.")) {
    if (request.nextUrl.pathname === "/") return NextResponse.rewrite(new URL("/news", request.url));
    return NextResponse.redirect(new URL("/", request.url));
  }
  if (!accountsOn()) return NextResponse.next();
  const response = NextResponse.next({ request });
  const claims = verifyToken(request.cookies.get(SESSION_COOKIE)?.value);
  const signedIn = Boolean(claims?.sub), path = request.nextUrl.pathname;
  const redirect = (to: URL) => NextResponse.redirect(to);
  // Design Deck (the design system showcase this app grew from) is for the administrator only.
  if (path.startsWith("/design-deck") || path.startsWith("/archetypes")) {
    if (!signedIn) { const login = new URL("/login", request.url); login.searchParams.set("next", path); return redirect(login); }
    return adminEmails().includes(String(claims?.email ?? "").toLowerCase()) ? response : redirect(new URL("/library", request.url));
  }
  if (path.startsWith("/api/")) return signedIn ? response : NextResponse.json({ error: "로그인이 필요하다. 다시 로그인해 달라.", kind: "auth" }, { status: 401 });
  if (path === "/login") {
    if (!signedIn) return response;
    const next = request.nextUrl.searchParams.get("next") ?? "/library";
    return redirect(new URL(next.startsWith("/") && !next.startsWith("//") && next !== "/login" ? next : "/library", request.url));
  }
  if (!signedIn) {
    const login = new URL("/login", request.url);
    // The library keeps its query (a NAYSOR News link to an item) through sign-in.
    if (path !== "/" && (path !== "/library" || request.nextUrl.search)) login.searchParams.set("next", path + request.nextUrl.search);
    return redirect(login);
  }
  return response;
}

export const config = { matcher: ["/", "/login", "/library", "/reader/:path*", "/api/research", "/api/guide", "/api/concept", "/admin", "/design-deck", "/archetypes", "/archetypes/:path*"] };
