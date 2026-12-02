import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * PAPERFLOW's sign-in session: a signed cookie (HMAC-SHA256 with PAPERFLOW_SESSION_SECRET, set on the
 * server only). It names the account and expires; nothing else is in it. Read by the proxy (the page
 * gate) and by route handlers.
 */
export const SESSION_COOKIE = "pf_session";
export const SESSION_DAYS = 30;
export interface SessionClaims { sub: string; email: string; exp: number; iat: number; purpose?: "session" | "reset"; pw?: string }

const secret = () => process.env.PAPERFLOW_SESSION_SECRET ?? "";
export const sessionsEnabled = () => secret().length >= 32;
const base64Url = (value: Buffer | string) => Buffer.from(value).toString("base64url");
const mac = (body: string) => createHmac("sha256", secret()).update(body).digest();

export function signToken(claims: Omit<SessionClaims, "iat" | "exp">, seconds: number) {
  if (!sessionsEnabled()) throw new Error("PAPERFLOW_SESSION_SECRET is not set");
  const now = Math.floor(Date.now() / 1000);
  const body = base64Url(JSON.stringify({ ...claims, iat: now, exp: now + seconds }));
  return `${body}.${base64Url(mac(body))}`;
}

export function verifyToken(token: string | undefined | null, purpose: "session" | "reset" = "session"): SessionClaims | null {
  if (!token || !sessionsEnabled()) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;
  const given = Buffer.from(signature, "base64url"), expected = mac(body);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const claims = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionClaims;
    if ((claims.purpose ?? "session") !== purpose || typeof claims.sub !== "string" || claims.exp * 1000 < Date.now()) return null;
    return claims;
  } catch { return null; }
}

export const sessionCookie = (token: string) => ({ name: SESSION_COOKIE, value: token, httpOnly: true, secure: true, sameSite: "lax" as const, path: "/", maxAge: SESSION_DAYS * 86400 });
