import { beforeEach, describe, expect, it, vi } from "vitest";

const calls: { text: string; params: unknown[] }[] = [];
let answer: Record<string, unknown>[] = [];
vi.mock("@neondatabase/serverless", () => ({ neon: () => ({ query: async (text: string, params: unknown[]) => { calls.push({ text, params }); return answer; } }) }));

const { fromTable, scopeQuery, runQuery } = await import("@/lib/paperflow/cloud/sql");
const { QueryBuilder } = await import("@/lib/paperflow/cloud/query");
const { signToken, verifyToken } = await import("@/lib/paperflow/cloud/session-token");

beforeEach(() => { calls.length = 0; answer = []; process.env.DATABASE_URL = "postgres://test"; });

describe("cloud database on Neon", () => {
  it("turns the old query shape into parameterised SQL", async () => {
    answer = [{ id: "a", updated_at: new Date("2026-12-02T01:02:03.456Z"), byte_length: "1234" }];
    const { data, error } = await fromTable("documents").select("id, updated_at, byte_length").eq("user_id", "00000000-0000-0000-0000-000000000001").in("id", ["a", "b"]).order("id").range(1000, 1999);
    expect(error).toBeNull();
    expect(calls[0].text).toBe(`select "id", "updated_at", "byte_length" from "documents" where "user_id" = $1::uuid and "id" = any($2::text[]) order by "id" asc limit 1000 offset 1000`);
    expect(calls[0].params).toEqual(["00000000-0000-0000-0000-000000000001", ["a", "b"]]);
    expect(data).toEqual([{ id: "a", updated_at: "2026-12-02T01:02:03.456Z", byte_length: 1234 }]);
  });
  it("reads JSON fields under their own names and upserts with the conflict columns", async () => {
    await fromTable("annotations").select("id, en:data->en, data->>hash");
    expect(calls[0].text).toBe(`select "id", "data"->'en' as "en", "data"->>'hash' as "hash" from "annotations"`);
    await fromTable("annotations").upsert([{ user_id: "u", id: "n1", document_id: "d", data: { text: "memo" }, deleted: false, updated_at: "2026-12-02T00:00:00.000Z" }], { onConflict: "user_id,id" });
    expect(calls[1].text).toContain(`on conflict ("user_id", "id") do update set "document_id" = excluded."document_id"`);
    expect(calls[1].params).toContain(JSON.stringify({ text: "memo" }));
    await fromTable("annotations").upsert([{ user_id: "u", id: "n1", document_id: "d", data: {} }], { onConflict: "user_id,id", ignoreDuplicates: true });
    expect(calls[2].text).toContain(`on conflict ("user_id", "id") do nothing`);
  });
  it("refuses names that are not in the schema", async () => {
    const { error } = await fromTable("documents").select("id; drop table accounts");
    expect(error?.message).toMatch(/unsupported column/);
    expect((await fromTable("accounts").select("*")).error?.message).toMatch(/unknown table/);
    expect(calls).toHaveLength(0);
  });
  it("limits a browser's query to its own account", () => {
    const query = scopeQuery({ table: "annotations", action: "upsert", filters: [{ column: "user_id", op: "eq", value: "someone-else" }], rows: [{ user_id: "someone-else", id: "x" }] }, "me");
    expect(query.filters).toEqual([{ column: "user_id", op: "eq", value: "me" }]);
    expect(query.rows).toEqual([{ user_id: "me", id: "x" }]);
    expect(() => scopeQuery({ table: "shared_translations", action: "select", filters: [] }, "me")).toThrow();
    expect(() => scopeQuery({ table: "profiles", action: "update", filters: [], patch: { plan: "admin" } }, "me")).toThrow();
  });
  it("needs a filter to change or delete rows", async () => {
    await expect(runQuery({ table: "documents", action: "delete", filters: [] })).rejects.toThrow();
  });
  it("records the query in the browser builder without running SQL", async () => {
    let seen: unknown = null;
    await new QueryBuilder(async query => { seen = query; return { data: [], error: null }; }, "translations").select("document_id, unit_id").eq("prompt_version", "v1");
    expect(seen).toEqual({ table: "translations", action: "select", columns: "document_id, unit_id", filters: [{ column: "prompt_version", op: "eq", value: "v1" }] });
  });
});

describe("session cookie", () => {
  it("signs, verifies and rejects tampering, expiry and the wrong purpose", () => {
    process.env.PAPERFLOW_SESSION_SECRET = "x".repeat(40);
    const token = signToken({ sub: "user-1", email: "a@b.co" }, 60);
    expect(verifyToken(token)?.sub).toBe("user-1");
    expect(verifyToken(token, "reset")).toBeNull();
    const [body] = token.split(".");
    expect(verifyToken(`${body}.${"A".repeat(43)}`)).toBeNull();
    expect(verifyToken(signToken({ sub: "user-1", email: "a@b.co" }, -10))).toBeNull();
    process.env.PAPERFLOW_SESSION_SECRET = "y".repeat(40);
    expect(verifyToken(token)).toBeNull();
  });
});
