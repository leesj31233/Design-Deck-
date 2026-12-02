import { createClient } from "@supabase/supabase-js";
import { ingestAuthorized } from "@/lib/paperflow/intel/ingest-auth";
import { dbEnabled, fromTable, rawQuery } from "@/lib/paperflow/cloud/sql";
import { blobKey, blobPdfEnabled } from "@/lib/paperflow/cloud/blob-pdf";

export const maxDuration = 300;

/**
 * One-off move from Supabase to Neon (2026-12-02), owner only (the ingest bearer token).
 *   GET  ?step=probe                 what Supabase still answers, row counts on both sides
 *   POST ?step=accounts              accounts (without passwords: Supabase never hands out hashes) and profiles
 *   POST ?step=<table>&from=N        documents | annotations | translations | credit_usage | shared_translations
 *   POST ?step=pdfs&from=N           PDFs from the Supabase bucket into the private Blob store
 * Existing Neon rows are never overwritten (newer data from the new app wins). Reports counts only.
 */
const TABLES = ["documents", "annotations", "translations", "credit_usage", "shared_translations"] as const;
const KEYS: Record<(typeof TABLES)[number], string> = { documents: "user_id,id", annotations: "user_id,id", translations: "user_id,document_id,unit_id", credit_usage: "user_id,month", shared_translations: "source_hash" };
function supabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
const guard = (request: Request) => !ingestAuthorized(request) ? Response.json({ error: "unauthorized" }, { status: 401 }) : !dbEnabled() ? Response.json({ error: "no database" }, { status: 503 }) : null;

export async function GET(request: Request) {
  const refused = guard(request); if (refused) return refused;
  const sb = supabase(), report: Record<string, unknown> = {};
  if (sb) {
    const users = await sb.auth.admin.listUsers({ page: 1, perPage: 1 });
    report.supabaseAuth = users.error ? `error: ${users.error.message}` : "ok";
    for (const table of ["profiles", ...TABLES]) {
      const { count, error } = await sb.from(table).select("*", { count: "exact", head: true });
      report[`supabase.${table}`] = error ? `error: ${error.message}` : count;
    }
    const files = await sb.storage.from("papers").list("", { limit: 1 });
    report.supabaseStorage = files.error ? `error: ${files.error.message}` : "ok";
  } else report.supabase = "not configured";
  for (const table of ["accounts", "profiles", ...TABLES]) report[`neon.${table}`] = Number((await rawQuery(`select count(*)::int as n from "${table}"`))[0]?.n ?? 0);
  return Response.json(report);
}

export async function POST(request: Request) {
  const refused = guard(request); if (refused) return refused;
  const sb = supabase();
  if (!sb) return Response.json({ error: "supabase not configured" }, { status: 503 });
  const params = new URL(request.url).searchParams, step = params.get("step") ?? "", started = Date.now();
  let from = Math.max(0, Number(params.get("from") ?? 0) || 0);

  if (step === "accounts") {
    let copied = 0;
    for (let page = 1; page <= 50; page++) {
      const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 200 });
      if (error) return Response.json({ error: error.message, copied }, { status: 502 });
      for (const user of data.users) {
        if (!user.email) continue;
        const meta = user.user_metadata ?? {};
        const rows = await rawQuery("insert into accounts (id, email, display_name, created_at, last_sign_in_at) values ($1::uuid, $2, $3, $4::timestamptz, $5::timestamptz) on conflict do nothing returning id", [user.id, user.email.toLowerCase(), meta.full_name ?? meta.name ?? null, user.created_at, user.last_sign_in_at ?? null]);
        copied += rows.length;
      }
      if (data.users.length < 200) break;
    }
    const { data: profiles, error } = await sb.from("profiles").select("id, display_name, avatar_url, storage_mode, plan, created_at, updated_at");
    if (error) return Response.json({ error: error.message, copied }, { status: 502 });
    const known = new Set((await rawQuery("select id::text from accounts")).map(row => String(row.id)));
    await rawQuery("insert into profiles (id) select id from accounts on conflict do nothing");
    for (const profile of profiles ?? []) if (known.has(profile.id)) await fromTable("profiles").update({ display_name: profile.display_name, avatar_url: profile.avatar_url, storage_mode: profile.storage_mode, plan: profile.plan, created_at: profile.created_at, updated_at: profile.updated_at }).eq("id", profile.id);
    return Response.json({ step, accounts: copied, profiles: profiles?.length ?? 0 });
  }

  if ((TABLES as readonly string[]).includes(step)) {
    const table = step as (typeof TABLES)[number], known = new Set((await rawQuery("select id::text from accounts")).map(row => String(row.id)));
    let copied = 0;
    const order = KEYS[table].split(",");
    while (Date.now() - started < 240_000) {
      let query = sb.from(table).select("*");
      for (const column of order) query = query.order(column);
      const { data, error } = await query.range(from, from + 199);
      if (error) return Response.json({ error: error.message, step, from, copied }, { status: 502 });
      const rows = (data ?? []).filter(row => table === "shared_translations" || known.has(String(row.user_id)));
      if (rows.length) {
        // Insert only what Neon lacks: "on conflict do nothing" through a key list the new app may already have written.
        const result = await fromTable(table).upsert(rows, { onConflict: KEYS[table], ignoreDuplicates: true });
        if (result.error) return Response.json({ error: result.error.message, step, from, copied }, { status: 502 });
        copied += rows.length;
      }
      from += data?.length ?? 0;
      if (!data || data.length < 200) return Response.json({ step, done: true, copied, next: null });
    }
    return Response.json({ step, done: false, copied, next: from });
  }

  if (step === "pdfs") {
    if (!blobPdfEnabled()) return Response.json({ error: "blob store not configured" }, { status: 503 });
    const token = process.env.BLOB_READ_WRITE_TOKEN!, store = token.split("_")[3];
    let moved = 0, failed = 0;
    while (Date.now() - started < 240_000) {
      const rows = await rawQuery("select user_id::text as user_id, id, storage_path from documents where storage_path is not null and storage_path not like 'blob:%' and storage_path not like 'r2:%' order by user_id, id limit 20 offset $1", [from]);
      if (!rows.length) return Response.json({ step, done: true, moved, failed, next: null });
      for (const row of rows) {
        const { data, error } = await sb.storage.from("papers").download(String(row.storage_path));
        if (error || !data) { failed++; continue; }
        const key = blobKey(String(row.user_id), String(row.id));
        const put = await fetch(`https://vercel.com/api/blob/?${new URLSearchParams({ pathname: key })}`, { method: "PUT", body: data, headers: { authorization: `Bearer ${token}`, "x-api-version": "12", "x-vercel-blob-store-id": store, "x-vercel-blob-access": "private", "x-content-type": "application/pdf", "x-add-random-suffix": "0", "x-allow-overwrite": "1" } });
        if (!put.ok) { failed++; continue; }
        await fromTable("documents").update({ storage_path: `blob:${key}` }).eq("user_id", String(row.user_id)).eq("id", String(row.id));
        moved++;
      }
      // Moved rows drop out of the list; only the failures stay ahead of the offset.
      from = failed;
    }
    return Response.json({ step, done: false, moved, failed, next: from });
  }
  return Response.json({ error: "unknown step" }, { status: 400 });
}
