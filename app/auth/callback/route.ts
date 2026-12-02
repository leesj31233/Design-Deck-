import { NextResponse } from "next/server";

/** Old Google / e-mail sign-in links (Supabase, before 2026-12-02) return here: send them to sign-in. */
export function GET(request: Request) {
  const url = new URL(request.url), next = url.searchParams.get("next") ?? "/library";
  const target = next.startsWith("/") && !next.startsWith("//") ? next : "/library";
  return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(target)}`, url.origin));
}
