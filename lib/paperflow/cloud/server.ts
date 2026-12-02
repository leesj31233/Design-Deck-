import type { SupabaseClient } from "@supabase/supabase-js";
import { isOwnerEmail, type AccountPlan, type StorageMode } from "./config";
import { PLANS, creditMonth, isPlanTier, type PlanTier } from "./plans";
import { r2Enabled } from "./r2";
import { blobPdfEnabled } from "./blob-pdf";
import { QueryBuilder } from "./query";
import { dbEnabled, runQuery, runRpc, scopeQuery } from "./sql";
import { accountById, listAccounts, sessionUser, userOf, type CloudUser } from "./auth";
import { sessionsEnabled } from "./session-token";

export type { CloudUser } from "./auth";
/** Accounts and the database are on: Neon (DATABASE_URL) and a session secret. */
export const accountsReady = () => dbEnabled() && sessionsEnabled();

/**
 * The database as the signed-in user: every query is limited to their rows (what Supabase's row
 * level security did). Null when signed out.
 */
export async function userClient(): Promise<SupabaseClient | null> {
  const user = accountsReady() ? await sessionUser() : null;
  if (!user) return null;
  return { from: (table: string) => new QueryBuilder(query => runQuery(scopeQuery(query, user.id)), table) } as unknown as SupabaseClient;
}

const unavailable = async () => ({ data: null, error: { message: "Supabase storage is no longer used" } });
const storage = { from: () => new Proxy({}, { get: () => unavailable }) };
let admin: SupabaseClient | null = null;
/**
 * Server-only database access for work across accounts (quota checks, the admin page, the shared
 * cache), with the same query shape the app used with Supabase's service client. File storage
 * moved to Vercel Blob, so `storage` answers every call with an error.
 */
export function adminClient(): SupabaseClient | null {
  if (!dbEnabled()) return null;
  admin ??= {
    from: (table: string) => new QueryBuilder(runQuery, table),
    rpc: (name: string, args: Record<string, unknown>) => runRpc(name, args),
    storage,
    auth: { admin: {
      listUsers: async ({ page = 1, perPage = 50 }: { page?: number; perPage?: number } = {}) => {
        try { return { data: { users: (await listAccounts((page - 1) * perPage, perPage)).map(userOf) }, error: null }; }
        catch (error) { return { data: { users: [] }, error: { message: String(error) } }; }
      },
      getUserById: async (id: string) => {
        try { const row = await accountById(id); return { data: { user: row ? userOf(row) : null }, error: null }; }
        catch (error) { return { data: { user: null }, error: { message: String(error) } }; }
      }
    } }
  } as unknown as SupabaseClient;
  return admin;
}

export async function currentUser(): Promise<CloudUser | null> {
  if (!accountsReady()) return null;
  try { return await sessionUser(); } catch { return null; }
}

/**
 * A user's plan. New accounts are Testers; the administrator sets Basic / Pro / Admin on the admin
 * page. Administrator e-mails (PAPERFLOW_OWNER_EMAILS) are always Admin: no storage or credit limit.
 */
export async function accountPlan(user: CloudUser): Promise<AccountPlan> {
  const owner = isOwnerEmail(user.email), db = adminClient(), month = creditMonth();
  let usedBytes = 0, creditsUsed = 0, tier: PlanTier = owner ? "admin" : "tester", mode: StorageMode = "cloud";
  if (db) {
    const [{ data: used }, { data: profile }, { data: credit }] = await Promise.all([
      db.rpc("storage_used_bytes", { uid: user.id }),
      db.from("profiles").select("plan, storage_mode").eq("id", user.id).maybeSingle(),
      db.from("credit_usage").select("used").eq("user_id", user.id).eq("month", month).maybeSingle()
    ]);
    usedBytes = Number(used ?? 0); creditsUsed = Number(credit?.used ?? 0);
    if (!owner && isPlanTier(profile?.plan)) tier = profile.plan;
    if (!owner && profile?.storage_mode === "local") mode = "local";
  }
  const spec = PLANS[tier];
  return { tier, mode, quotaBytes: spec.storageBytes, usedBytes, owner: owner || tier === "admin", store: blobPdfEnabled() ? "blob" : r2Enabled() ? "r2" : "supabase", credits: { used: creditsUsed, limit: spec.monthlyCredits, month } };
}

export async function isAdmin(user: CloudUser | null) {
  if (!user) return false;
  if (isOwnerEmail(user.email)) return true;
  const { data } = await adminClient()?.from("profiles").select("plan").eq("id", user.id).maybeSingle() ?? { data: null };
  return data?.plan === "admin";
}

/**
 * Credit gate for an AI request that would cost `amount` credits. Returns a refusal Response when
 * the month's credits would run out, otherwise `charge(spent)` to record what was actually used.
 * Without accounts (local development) nothing is counted.
 */
export async function creditGate(amount: number): Promise<Response | { charge: (spent: number) => Promise<void> }> {
  const free = { charge: async () => undefined };
  if (!accountsReady() || !adminClient()) return free;
  const user = await currentUser();
  if (!user) return Response.json({ error: "로그인이 필요합니다. 다시 로그인해 주세요.", kind: "auth" }, { status: 401 });
  const plan = await accountPlan(user), { used, limit, month } = plan.credits;
  if (limit !== null && used + amount > limit) return Response.json({ error: `이번 달 크레딧을 모두 사용했습니다 (${used.toLocaleString()} / ${limit.toLocaleString()}). 필요한 크레딧: ${amount.toLocaleString()}. 다음 달 1일에 다시 채워집니다.`, kind: "quota", credits: plan.credits }, { status: 402 });
  return { charge: async spent => { if (spent > 0) await adminClient()!.rpc("consume_credits", { uid: user.id, period: month, amount: spent }); } };
}
