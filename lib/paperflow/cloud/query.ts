/**
 * A small query builder with the shape PAPERFLOW's code already used (supabase-js style:
 * from(table).select(...).eq(...).in(...)...), so the app moved from Supabase to Neon Postgres
 * without rewriting every query. The builder only records the query; an executor runs it: SQL on
 * the server (cloud/sql.ts), or a POST to /api/cloud/db in the browser, where the server scopes it
 * to the signed-in account.
 */
export type Filter =
  | { column: string; op: "eq" | "neq" | "like"; value: string | number | boolean }
  | { column: string; op: "in"; value: (string | number)[] }
  | { column: string; op: "is" | "notis"; value: null };
export interface Query {
  table: string;
  action: "select" | "upsert" | "insert" | "update" | "delete";
  columns?: string;
  filters: Filter[];
  order?: { column: string; ascending: boolean }[];
  range?: [number, number];
  limit?: number;
  single?: "maybe" | "one";
  rows?: Record<string, unknown>[];
  patch?: Record<string, unknown>;
  onConflict?: string;
  /** Upsert that keeps rows already there (ignoreDuplicates). */
  ignore?: boolean;
  count?: boolean;
}
export interface QueryError { message: string; code?: string }
// Rows are loosely typed, as they were with supabase-js and no generated types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface Result<T = any> { data: T; error: QueryError | null; count?: number | null }
export type Executor = (query: Query) => Promise<Result>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class QueryBuilder<T = any> implements PromiseLike<Result<T>> {
  private query: Query;
  constructor(private readonly run: Executor, table: string) { this.query = { table, action: "select", filters: [] }; }
  select(columns = "*", options?: { count?: "exact" }) {
    // After a write, select() asks for the written rows; this builder returns none, which callers here do not use.
    if (this.query.action === "select") this.query.columns = columns;
    if (options?.count) this.query.count = true;
    return this as unknown as QueryBuilder<Row[]>;
  }
  upsert(rows: Row | Row[], options?: { onConflict?: string; ignoreDuplicates?: boolean }) { Object.assign(this.query, { action: "upsert", rows: Array.isArray(rows) ? rows : [rows], onConflict: options?.onConflict, ignore: options?.ignoreDuplicates || undefined }); return this as unknown as QueryBuilder<null>; }
  insert(rows: Row | Row[]) { Object.assign(this.query, { action: "insert", rows: Array.isArray(rows) ? rows : [rows] }); return this as unknown as QueryBuilder<null>; }
  update(patch: Row) { Object.assign(this.query, { action: "update", patch }); return this as unknown as QueryBuilder<null>; }
  delete() { this.query.action = "delete"; return this as unknown as QueryBuilder<null>; }
  eq(column: string, value: string | number | boolean) { this.query.filters.push({ column, op: "eq", value }); return this; }
  neq(column: string, value: string | number | boolean) { this.query.filters.push({ column, op: "neq", value }); return this; }
  like(column: string, value: string) { this.query.filters.push({ column, op: "like", value }); return this; }
  in(column: string, value: readonly (string | number)[]) { this.query.filters.push({ column, op: "in", value: [...value] }); return this; }
  is(column: string, value: null) { this.query.filters.push({ column, op: "is", value }); return this; }
  not(column: string, operator: "is", value: null) { if (operator !== "is") throw new Error(`not.${operator} is not supported`); this.query.filters.push({ column, op: "notis", value }); return this; }
  order(column: string, options?: { ascending?: boolean }) { (this.query.order ??= []).push({ column, ascending: options?.ascending ?? true }); return this; }
  range(from: number, to: number) { this.query.range = [from, to]; return this; }
  limit(count: number) { this.query.limit = count; return this; }
  maybeSingle() { this.query.single = "maybe"; return this as unknown as QueryBuilder<Row | null>; }
  single() { this.query.single = "one"; return this as unknown as QueryBuilder<Row>; }
  then<A = Result<T>, B = never>(resolve?: ((value: Result<T>) => A | PromiseLike<A>) | null, reject?: ((reason: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return this.run(this.query).catch((error: unknown) => ({ data: null, error: { message: error instanceof Error ? error.message : String(error) } })).then(resolve as never, reject);
  }
}

/** Identifiers and JSON keys a query may name: plain lower-case words only, never SQL. */
export const IDENTIFIER = /^[a-z_][a-z0-9_]{0,62}$/;
export const JSON_KEY = /^[A-Za-z0-9_]{1,64}$/;
