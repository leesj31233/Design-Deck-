"use client";
import { useEffect } from "react";
import { PaperflowMark } from "@/components/paperflow/shell/paperflow-logo";

/** Old confirmation e-mails (Supabase, before 2026-12-02) land here: sign-up no longer needs one, so go to sign-in. */
export default function ConfirmPage() {
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("next") ?? "/library", next = value.startsWith("/") && !value.startsWith("//") ? value : "/library";
    window.location.replace(`/login?next=${encodeURIComponent(next)}`);
  }, []);
  return <main className="pf-login-confirm"><PaperflowMark size={44}/><h1>로그인 화면으로 이동하는 중…</h1><span className="pf-loader" aria-hidden="true"/></main>;
}
