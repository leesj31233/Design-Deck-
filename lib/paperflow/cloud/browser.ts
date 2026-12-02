"use client";
import { cloudEnabled } from "./config";
import { QueryBuilder, type Query, type Result } from "./query";

/**
 * The browser side of PAPERFLOW accounts. Accounts and the database live on PAPERFLOW's own server
 * (Neon Postgres, a signed session cookie); the browser reaches them through /api/auth/* and
 * /api/cloud/db. cloudClient() keeps the small part of the old Supabase client shape the sync uses.
 */
export interface CloudSession { user: { id: string; email: string; user_metadata: { full_name?: string; name?: string; avatar_url?: string; picture?: string } } }
type AuthEvent = "SIGNED_IN" | "SIGNED_OUT" | "USER_UPDATED" | "INITIAL_SESSION";
const listeners = new Set<(event: AuthEvent, session: CloudSession | null) => void>();
const emit = (event: AuthEvent, session: CloudSession | null) => { for (const listener of listeners) listener(event, session); };

async function post(path: string, body?: unknown) {
  const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}), credentials: "same-origin" });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "요청을 처리하지 못했습니다.");
  return data;
}
const sessionOf = (user: CloudSession["user"] | null | undefined): CloudSession | null => user ? { user: { id: user.id, email: user.email, user_metadata: user.user_metadata ?? {} } } : null;

async function runRemote(query: Query): Promise<Result> {
  const response = await fetch("/api/cloud/db", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(query), credentials: "same-origin" });
  const body = await response.json().catch(() => null) as Result | null;
  if (response.status === 401) emit("SIGNED_OUT", null);
  return body ?? { data: null, error: { message: `cloud ${response.status}` } };
}

const client = {
  from: (table: string) => new QueryBuilder(runRemote, table),
  auth: {
    async getSession(): Promise<{ data: { session: CloudSession | null } }> {
      try { const body = await (await fetch("/api/auth/session", { cache: "no-store", credentials: "same-origin" })).json(); return { data: { session: sessionOf(body.user) } }; }
      catch { return { data: { session: null } }; }
    },
    onAuthStateChange(listener: (event: AuthEvent, session: CloudSession | null) => void) { listeners.add(listener); return { data: { subscription: { unsubscribe: () => listeners.delete(listener) } } }; },
    async signOut() { await post("/api/auth/signout").catch(() => undefined); emit("SIGNED_OUT", null); }
  }
};
export type CloudClient = typeof client;
/** The browser's account client; null without cloud accounts. */
export function cloudClient(): CloudClient | null {
  if (!cloudEnabled || typeof window === "undefined") return null;
  return client;
}

export const MIN_PASSWORD = 8;
function checkEmail(email: string) {
  const address = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw new Error("이메일 주소를 확인해 주세요.");
  return address;
}
export function authMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return message || "요청을 처리하지 못했습니다.";
}
function ready() { if (!cloudEnabled) throw new Error("클라우드 계정이 아직 설정되지 않았습니다."); }

/** Sign up with email and password; the account opens at once (there is no confirmation mail). */
export async function signUpWithPassword(email: string, password: string) {
  ready();
  if (password.length < MIN_PASSWORD) throw new Error(`비밀번호는 ${MIN_PASSWORD}자 이상이어야 합니다.`);
  const { user } = await post("/api/auth/signup", { email: checkEmail(email), password });
  emit("SIGNED_IN", sessionOf(user));
}

/** Sign in on this device; the session lives in an http-only cookie so the server sees it too. */
export async function signInWithPassword(email: string, password: string) {
  ready();
  const { user } = await post("/api/auth/signin", { email: checkEmail(email), password });
  emit("SIGNED_IN", sessionOf(user));
}

/** A new password while signed in. */
export async function updatePassword(password: string) {
  if (password.length < MIN_PASSWORD) throw new Error(`비밀번호는 ${MIN_PASSWORD}자 이상이어야 합니다.`);
  const { user } = await post("/api/auth/password", { password });
  emit("USER_UPDATED", sessionOf(user));
}

/** A new password from an administrator's one-time link (#token=… in the address). */
export async function resetWithToken(token: string, password: string) {
  if (password.length < MIN_PASSWORD) throw new Error(`비밀번호는 ${MIN_PASSWORD}자 이상이어야 합니다.`);
  const { user } = await post("/api/auth/reset", { token, password });
  emit("SIGNED_IN", sessionOf(user));
}

/** Administrator: a one-time link that lets the account's owner set a password (valid 3 days). */
export async function createResetLink(email: string): Promise<string> {
  const { link } = await post("/api/auth/reset-link", { email: checkEmail(email) });
  return link as string;
}

export async function signOut() { await client.auth.signOut(); }
