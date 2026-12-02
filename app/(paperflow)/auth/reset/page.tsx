"use client";
import { useEffect, useState } from "react";

// Read once per page load: the address loses its token right away, and a second effect run must not see a bare address.
let landing: string | null = null;
import Link from "next/link";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { PaperflowMark } from "@/components/paperflow/shell/paperflow-logo";
import { MIN_PASSWORD, authMessage, cloudClient, resetWithToken, updatePassword } from "@/lib/paperflow/cloud/browser";

/**
 * Where an administrator's one-time link lands (#token=…): set the password, open the library.
 * Opened without a link while signed in, it changes the current password.
 */
export default function ResetPage() {
  const [state, setState] = useState<"checking" | "ready" | "failed">("checking"), [error, setError] = useState("");
  const [password, setPassword] = useState(""), [confirm, setConfirm] = useState(""), [show, setShow] = useState(false), [busy, setBusy] = useState(false), [token, setToken] = useState("");
  useEffect(() => {
    landing ??= window.location.hash;
    if (window.location.hash) history.replaceState(null, "", window.location.pathname);
    const given = new URLSearchParams(landing.replace(/^#/, "")).get("token") ?? "";
    if (given) { setToken(given); setState("ready"); return; }
    void (cloudClient()?.auth.getSession() ?? Promise.resolve({ data: { session: null } }))
      .then(({ data }) => { if (data.session) setState("ready"); else { setState("failed"); setError("설정 정보가 없는 링크입니다. 관리자에게 비밀번호 설정 링크를 요청해 주세요."); } });
  }, []);
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try { if (password !== confirm) throw new Error("두 비밀번호가 다릅니다."); if (token) await resetWithToken(token, password); else await updatePassword(password); window.location.replace("/library"); }
    catch (cause) { setError(authMessage(cause)); setBusy(false); }
  };
  return <main className="pf-login-confirm">
    <PaperflowMark size={44}/>
    {state === "checking" ? <><h1>링크를 확인하는 중…</h1><span className="pf-loader" aria-hidden="true"/></>
      : state === "failed" ? <><h1>링크를 쓸 수 없습니다</h1><p role="alert">{error}</p><Link href="/login" className="pf-login-primary">로그인 화면으로</Link></>
      : <div className="pf-login-card pf-login-reset">
        <h2>새 비밀번호</h2>
        <form onSubmit={event => void save(event)} className="pf-login-form">
          <label htmlFor="pf-reset-password">새 비밀번호</label>
          <span className="pf-login-password"><input id="pf-reset-password" type={show ? "text" : "password"} autoComplete="new-password" required minLength={MIN_PASSWORD} placeholder={`${MIN_PASSWORD}자 이상`} value={password} onChange={event => setPassword(event.target.value)} autoFocus/>
            <button type="button" onClick={() => setShow(value => !value)} aria-label={show ? "비밀번호 숨기기" : "비밀번호 보기"}>{show ? <EyeOff size={16}/> : <Eye size={16}/>}</button></span>
          <label htmlFor="pf-reset-confirm">비밀번호 확인</label>
          <input id="pf-reset-confirm" type={show ? "text" : "password"} autoComplete="new-password" required value={confirm} onChange={event => setConfirm(event.target.value)} placeholder="한 번 더"/>
          <button type="submit" className="pf-login-primary" disabled={busy || password.length < MIN_PASSWORD || password !== confirm}>{busy ? "저장하는 중…" : <>저장하고 서재 열기 <ArrowRight size={16}/></>}</button>
        </form>
        {error && <p className="pf-login-error" role="alert">{error}</p>}
      </div>}
  </main>;
}
