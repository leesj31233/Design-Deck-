import { neon } from "@neondatabase/serverless";
import { IDENTIFIER, JSON_KEY, QueryBuilder, type Filter, type Query, type Result, type Row } from "./query";

/**
 * PAPERFLOW's database: Neon Postgres from the Vercel Marketplace (DATABASE_URL, set by the
 * integration). Server only. Queries come from QueryBuilder and are turned into parameterised SQL
 * here; table and column names are checked against the schema below, values are always parameters.
 */
const url = () => process.env.DATABASE_URL ?? "";
export const dbEnabled = () => Boolean(url()) && process.env.NAYSOR_NEWS_ONLY !== "1";
let client: ReturnType<typeof neon> | null = null;
export function sql() { client ??= neon(url()); return client; }
export async function rawQuery(text: string, params: unknown[] = []): Promise<Row[]> {
  return await sql().query(text, params) as Row[];
}

type Type = "uuid" | "text" | "jsonb" | "bigint" | "integer" | "boolean" | "timestamptz";
interface Table { columns: Record<string, Type>; key: string[]; owner?: string; userAccess?: "read" | "write" }
const TABLES: Record<string, Table> = {
  profiles: { columns: { id: "uuid", display_name: "text", avatar_url: "text", storage_quota_bytes: "bigint", storage_mode: "text", plan: "text", created_at: "timestamptz", updated_at: "timestamptz" }, key: ["id"], owner: "id", userAccess: "read" },
  documents: { columns: { user_id: "uuid", id: "text", filename: "text", title: "text", byte_length: "bigint", page_count: "integer", storage_path: "text", metadata: "jsonb", archived: "boolean", created_at: "timestamptz", updated_at: "timestamptz" }, key: ["user_id", "id"], owner: "user_id", userAccess: "write" },
  annotations: { columns: { user_id: "uuid", id: "text", document_id: "text", data: "jsonb", deleted: "boolean", updated_at: "timestamptz" }, key: ["user_id", "id"], owner: "user_id", userAccess: "write" },
  translations: { columns: { user_id: "uuid", document_id: "text", unit_id: "text", prompt_version: "text", page_index: "integer", text: "text", updated_at: "timestamptz" }, key: ["user_id", "document_id", "unit_id"], owner: "user_id", userAccess: "write" },
  shared_translations: { columns: { source_hash: "text", prompt_version: "text", text: "text", hits: "integer", created_at: "timestamptz" }, key: ["source_hash"] },
  credit_usage: { columns: { user_id: "uuid", month: "text", used: "integer", updated_at: "timestamptz" }, key: ["user_id", "month"], owner: "user_id", userAccess: "read" }
};

const quote = (name: string) => `"${name}"`;
function tableOf(name: string) {
  const table = Object.prototype.hasOwnProperty.call(TABLES, name) ? TABLES[name] : undefined;
  if (!table) throw new Error(`unknown table ${name}`);
  return table;
}
function column(table: Table, name: string) {
  if (!IDENTIFIER.test(name) || !(name in table.columns)) throw new Error(`unknown column ${name}`);
  return name;
}

/** "id, en:data->en, data->>hash" → select list and the name each value comes back under. */
function selectList(table: Table, columns = "*") {
  if (columns.trim() === "*") return Object.keys(table.columns).map(quote).join(", ");
  return columns.split(",").map(part => part.trim()).filter(Boolean).map(part => {
    const alias = part.includes(":") ? part.slice(0, part.indexOf(":")).trim() : null;
    const expression = alias ? part.slice(part.indexOf(":") + 1).trim() : part;
    const match = /^([a-z_][a-z0-9_]*)(?:(->>|->)([A-Za-z0-9_]+))?$/.exec(expression);
    if (!match || (alias && !IDENTIFIER.test(alias))) throw new Error(`unsupported column ${part}`);
    const [, name, arrow, key] = match;
    column(table, name);
    if (!arrow) return alias ? `${quote(name)} as ${quote(alias)}` : quote(name);
    if (!JSON_KEY.test(key)) throw new Error(`unsupported key ${key}`);
    return `${quote(name)}${arrow}'${key}' as ${quote(alias ?? key)}`;
  }).join(", ");
}

class Params {
  values: unknown[] = [];
  add(value: unknown, type: Type) {
    this.values.push(type === "jsonb" ? JSON.stringify(value ?? null) : value);
    return `$${this.values.length}::${type}`;
  }
}
function where(table: Table, filters: Filter[], params: Params) {
  if (!filters.length) return "";
  return " where " + filters.map(filter => {
    const name = column(table, filter.column), type = table.columns[name], col = quote(name);
    switch (filter.op) {
      case "eq": return `${col} = ${params.add(filter.value, type)}`;
      case "neq": return `${col} <> ${params.add(filter.value, type)}`;
      case "like": return `${col}::text like ${params.add(filter.value, "text")}`;
      case "in": params.values.push(filter.value); return `${col} = any($${params.values.length}::${type}[])`;
      case "is": return `${col} is null`;
      case "notis": return `${col} is not null`;
      default: throw new Error("unsupported filter");
    }
  }).join(" and ");
}
/** Dates as ISO strings and bigints as numbers, as supabase-js returned them. */
function shape(table: Table, rows: Row[]) {
  return rows.map(row => {
    const out: Row = {};
    for (const [key, value] of Object.entries(row)) {
      const type = table.columns[key];
      out[key] = value instanceof Date ? value.toISOString() : type === "bigint" && value !== null && value !== undefined ? Number(value) : value;
    }
    return out;
  });
}

const MAX_PARAMS = 60_000;
export async function runQuery(query: Query): Promise<Result> {
  const table = tableOf(query.table), name = quote(query.table);
  if (query.action === "select") {
    const params = new Params(), filter = where(table, query.filters, params);
    let text = `select ${selectList(table, query.columns)} from ${name}${filter}`;
    if (query.order?.length) text += " order by " + query.order.map(item => `${quote(column(table, item.column))} ${item.ascending ? "asc" : "desc"}`).join(", ");
    const [from, to] = query.range ?? [0, -1], limit = query.range ? Math.max(0, to - from + 1) : query.limit;
    if (limit !== undefined) text += ` limit ${Math.min(Math.floor(limit), 100_000)}`;
    if (from > 0) text += ` offset ${Math.floor(from)}`;
    const rows = shape(table, await rawQuery(text, params.values));
    let count: number | null = null;
    if (query.count) { const countParams = new Params(); count = Number((await rawQuery(`select count(*)::int as n from ${name}${where(table, query.filters, countParams)}`, countParams.values))[0]?.n ?? 0); }
    if (query.single === "one" && rows.length !== 1) return { data: null, error: { message: rows.length ? "more than one row" : "no rows", code: "PGRST116" } };
    return { data: query.single ? rows[0] ?? null : rows, error: null, count };
  }
  if (query.action === "upsert" || query.action === "insert") {
    const rows = query.rows ?? [];
    if (!rows.length) return { data: null, error: null };
    const names = [...new Set(rows.flatMap(row => Object.keys(row)))].map(key => column(table, key));
    const conflict = query.action === "upsert" ? (query.onConflict ? query.onConflict.split(",").map(item => column(table, item.trim())) : table.key) : null;
    const per = Math.max(1, Math.floor(MAX_PARAMS / names.length));
    for (let at = 0; at < rows.length; at += per) {
      const params = new Params();
      const values = rows.slice(at, at + per).map(row => `(${names.map(key => key in row && row[key] !== undefined ? params.add(row[key], table.columns[key]) : "default").join(", ")})`).join(", ");
      let text = `insert into ${name} (${names.map(quote).join(", ")}) values ${values}`;
      if (conflict) {
        const updates = names.filter(key => !conflict.includes(key));
        text += ` on conflict (${conflict.map(quote).join(", ")}) ` + (updates.length && !query.ignore ? `do update set ${updates.map(key => `${quote(key)} = excluded.${quote(key)}`).join(", ")}` : "do nothing");
      }
      await rawQuery(text, params.values);
    }
    return { data: null, error: null };
  }
  if (query.action === "update") {
    const params = new Params(), entries = Object.entries(query.patch ?? {}).filter(([, value]) => value !== undefined);
    if (!entries.length) return { data: null, error: null };
    const set = entries.map(([key, value]) => `${quote(column(table, key))} = ${params.add(value, table.columns[key])}`).join(", ");
    if (!query.filters.length) throw new Error("update needs a filter");
    await rawQuery(`update ${name} set ${set}${where(table, query.filters, params)}`, params.values);
    return { data: null, error: null };
  }
  if (query.action === "delete") {
    if (!query.filters.length) throw new Error("delete needs a filter");
    const params = new Params();
    await rawQuery(`delete from ${name}${where(table, query.filters, params)}`, params.values);
    return { data: null, error: null };
  }
  throw new Error("unsupported action");
}

/**
 * The same query limited to one account, for requests from the browser: every read, change and
 * delete is filtered to the account's rows, and every written row is stamped with the account.
 * Tables an account may not touch (the shared cache) and writes to read-only tables are refused.
 */
export function scopeQuery(query: Query, userId: string): Query {
  const table = tableOf(query.table);
  if (!table.owner || !table.userAccess) throw new Error("not allowed");
  if (query.action !== "select" && table.userAccess !== "write") throw new Error("read only");
  const filters: Filter[] = [...(query.filters ?? []).filter(filter => filter.column !== table.owner), { column: table.owner, op: "eq", value: userId }];
  return { ...query, filters, rows: query.rows?.map(row => ({ ...row, [table.owner!]: userId })), patch: query.patch ? Object.fromEntries(Object.entries(query.patch).filter(([key]) => key !== table.owner)) : undefined };
}

const RPC: Record<string, { args: [string, Type][]; returns: "bigint" | "integer" }> = {
  storage_used_bytes: { args: [["uid", "uuid"]], returns: "bigint" },
  consume_credits: { args: [["uid", "uuid"], ["period", "text"], ["amount", "integer"]], returns: "integer" }
};
export async function runRpc(name: string, args: Record<string, unknown>): Promise<Result> {
  const spec = Object.prototype.hasOwnProperty.call(RPC, name) ? RPC[name] : undefined;
  if (!spec) return { data: null, error: { message: `unknown function ${name}` } };
  try {
    const params = new Params(), call = spec.args.map(([arg, type]) => params.add(args[arg], type)).join(", ");
    const rows = await rawQuery(`select ${quote(name)}(${call}) as value`, params.values);
    return { data: rows[0]?.value === undefined || rows[0]?.value === null ? null : Number(rows[0].value), error: null };
  } catch (error) { return { data: null, error: { message: error instanceof Error ? error.message : String(error) } }; }
}

export const fromTable = (table: string) => new QueryBuilder(runQuery, table);
