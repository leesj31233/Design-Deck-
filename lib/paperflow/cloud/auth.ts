import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { rawQuery } from "./sql";
import { SESSION_COOKIE, signToken, verifyToken, SESSION_DAYS } from "./session-token";

/**
 * PAPERFLOW accounts (Neon table `accounts`), server only: email + password (scrypt), a signed session
 * cookie, and one-time reset links an administrator hands out (there is no mail sender).
 */
const scrypt = promisify(scryptCallback) as (password: string, salt: Buffer, length: number, options: { N: number; r: number; p: number; maxmem: number }) => Promise<Buffer>;
const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export const MIN_PASSWORD = 8;

export interface CloudUser { id: string; email: string; created_at: string; last_sign_in_at: string | null; email_confirmed_at: string; user_metadata: { full_name?: string } }
type AccountRow = { id: string; email: string; password_hash: string | null; display_name: string | null; created_at: Date | string; last_sign_in_at: Date | string | null };
const iso = (value: Date | string | null) => value === null ? null : value instanceof Date ? value.toISOString() : value;
export const userOf = (row: AccountRow): CloudUser => ({ id: row.id, email: row.email, created_at: iso(row.created_at)!, last_sign_in_at: iso(row.last_sign_in_at), email_confirmed_at: iso(row.created_at)!, user_metadata: row.display_name ? { full_name: row.display_name } : {} });

export const normalEmail = (email: unknown) => typeof email === "string" ? email.trim().toLowerCase() : "";
export const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;

async function hashPassword(password: string) {
  const salt = randomBytes(16), hash = await scrypt(password.normalize("NFKC"), salt, 64, SCRYPT);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}
async function passwordMatches(password: string, stored: string | null) {
  const [kind, salt, hash] = (stored ?? "").split("$");
  // Without a stored hash the same work is done anyway, so a missing account answers as slowly as a wrong password.
  const expected = kind === "scrypt" && salt && hash ? Buffer.from(hash, "base64") : Buffer.alloc(64);
  const actual = await scrypt(password.normalize("NFKC"), salt ? Buffer.from(salt, "base64") : randomBytes(16), 64, SCRYPT);
  return Boolean(stored) && actual.length === expected.length && timingSafeEqual(actual, expected);
}
/** Ties a reset link to the password it replaces: once the password changes, the link stops working. */
const passwordStamp = (stored: string | null) => createHash("sha256").update(stored ?? "none").digest("base64url").slice(0, 16);

export async function accountByEmail(email: string) { return (await rawQuery("select * from accounts where email = $1", [email]))[0] as AccountRow | undefined; }
export async function accountById(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  return (await rawQuery("select * from accounts where id = $1::uuid", [id]))[0] as AccountRow | undefined;
}
export async function listAccounts(offset: number, limit: number) { return (await rawQuery("select * from accounts order by created_at limit $1 offset $2", [limit, offset])) as AccountRow[]; }

async function startSession(row: AccountRow) {
  await rawQuery("update accounts set last_sign_in_at = now() where id = $1::uuid", [row.id]);
  const store = await cookies();
  store.set({ name: SESSION_COOKIE, value: signToken({ sub: row.id, email: row.email }, SESSION_DAYS * 86400), httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: SESSION_DAYS * 86400 });
  return userOf(row);
}

export class AuthError extends Error { constructor(message: string, readonly status = 400) { super(message); } }

export async function signUp(emailInput: unknown, password: unknown) {
  const email = normalEmail(emailInput);
  if (!validEmail(email)) throw new AuthError("이메일 주소를 확인해 주세요.");
  if (typeof password !== "string" || password.length < MIN_PASSWORD || password.length > 200) throw new AuthError(`비밀번호는 ${MIN_PASSWORD}자 이상이어야 합니다.`);
  const existing = await accountByEmail(email);
  if (existing) throw new AuthError(existing.password_hash ? "이미 가입된 이메일입니다. 로그인해 주세요." : "이미 등록된 이메일입니다. 관리자에게 비밀번호 설정 링크를 요청해 주세요.", 409);
  const rows = await rawQuery("insert into accounts (email, password_hash) values ($1, $2) on conflict (email) do nothing returning *", [email, await hashPassword(password)]);
  if (!rows[0]) throw new AuthError("이미 가입된 이메일입니다. 로그인해 주세요.", 409);
  await rawQuery("insert into profiles (id) values ($1::uuid) on conflict (id) do nothing", [rows[0].id]);
  return startSession(rows[0] as AccountRow);
}

export async function signIn(emailInput: unknown, password: unknown) {
  const email = normalEmail(emailInput), row = validEmail(email) ? await accountByEmail(email) : undefined;
  const ok = await passwordMatches(typeof password === "string" ? password : "", row?.password_hash ?? null);
  if (!row || !ok) {
    if (row && !row.password_hash) throw new AuthError("이 계정은 아직 비밀번호가 없습니다. 관리자에게 비밀번호 설정 링크를 요청해 주세요.", 401);
    throw new AuthError("이메일 또는 비밀번호가 맞지 않습니다.", 401);
  }
  return startSession(row);
}

export async function signOut() { (await cookies()).delete(SESSION_COOKIE); }

/** The signed-in account, from the session cookie (null when signed out or the account is gone). */
export async function sessionUser(): Promise<CloudUser | null> {
  const claims = verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!claims) return null;
  const row = await accountById(claims.sub);
  return row ? userOf(row) : null;
}

export async function setPassword(userId: string, password: unknown) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD || password.length > 200) throw new AuthError(`비밀번호는 ${MIN_PASSWORD}자 이상이어야 합니다.`);
  const rows = await rawQuery("update accounts set password_hash = $2 where id = $1::uuid returning *", [userId, await hashPassword(password)]);
  if (!rows[0]) throw new AuthError("계정을 찾지 못했습니다.", 404);
  return startSession(rows[0] as AccountRow);
}

/** A one-time link (valid 3 days) that lets the account's owner set a new password. */
export async function resetLink(origin: string, emailInput: unknown) {
  const row = await accountByEmail(normalEmail(emailInput));
  if (!row) throw new AuthError("그 이메일로 가입한 계정이 없습니다.", 404);
  const token = signToken({ sub: row.id, email: row.email, purpose: "reset", pw: passwordStamp(row.password_hash) }, 3 * 86400);
  return `${origin}/auth/reset#token=${token}`;
}

export async function resetPassword(token: unknown, password: unknown) {
  const claims = typeof token === "string" ? verifyToken(token, "reset") : null;
  const row = claims ? await accountById(claims.sub) : undefined;
  if (!claims || !row || claims.pw !== passwordStamp(row.password_hash)) throw new AuthError("링크가 만료되었거나 이미 사용되었습니다. 관리자에게 새 링크를 요청해 주세요.", 401);
  return setPassword(row.id, password);
}
