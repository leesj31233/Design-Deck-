/**
 * Vocabulary QC: every entry in engflow/content/vocab/data/*.json, or one file with --file.
 *   npx tsx scripts/check-vocab.ts                 # all files, summary + errors
 *   npx tsx scripts/check-vocab.ts --file daily-01 # one file (name without .json)
 * Exit 1 on any error. Duplicate headwords across files are errors (the later one must go).
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { VocabEntry } from "../engflow/content/vocab/types";
import { SET_PREFIX } from "../engflow/content/vocab/types";

const DIR = join(__dirname, "../engflow/content/vocab/data");
const args = process.argv.slice(2);
const only = args.includes("--file") ? args[args.indexOf("--file") + 1] : null;
const POS = /^(n\.|v\.|adj\.|adv\.|prep\.|conj\.|pron\.|det\.|num\.|int\.|phr\.v\.|expr\.|abbr\.)( \/ (n\.|v\.|adj\.|adv\.|prep\.|conj\.|pron\.|det\.|num\.|int\.))*$/;

const files = readdirSync(DIR).filter((f) => f.endsWith(".json")).sort();
const errors: string[] = [];
const seenId = new Map<string, string>();
const seenWord = new Map<string, string>();
let total = 0;
const bySet: Record<string, number> = {};
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

for (const file of files) {
  const name = file.replace(/\.json$/, "");
  let list: VocabEntry[];
  try {
    list = JSON.parse(readFileSync(join(DIR, file), "utf8"));
  } catch (e) {
    errors.push(`${file}: not valid JSON (${(e as Error).message})`);
    continue;
  }
  const check = !only || only === name;
  for (const v of list) {
    total++;
    bySet[v.set] = (bySet[v.set] ?? 0) + 1;
    const where = `${file}:${v.id ?? "?"} ${v.w ?? ""}`;
    const e = (m: string) => check && errors.push(`${where}: ${m}`);
    for (const k of ["id", "w", "pos", "ko", "ex", "exKo", "set"] as const) if (typeof v[k] !== "string" || !v[k].trim()) e(`missing ${k}`);
    if (!Array.isArray(v.order) || v.order.length < 1) e("missing order");
    if (typeof v.rank !== "number") e("missing rank");
    if (!v.id || !v.w || !v.ex || !Array.isArray(v.order)) continue;
    if (!SET_PREFIX[v.set] || !v.id.startsWith(SET_PREFIX[v.set])) e(`id must start with ${SET_PREFIX[v.set] ?? "a set prefix"}`);
    if (seenId.has(v.id)) e(`duplicate id (also in ${seenId.get(v.id)})`);
    seenId.set(v.id, file);
    const key = v.w.toLowerCase().replace(/[’']/g, "'").trim();
    if (seenWord.has(key)) e(`duplicate headword (also in ${seenWord.get(key)})`);
    else seenWord.set(key, file);
    if (!POS.test(v.pos)) e(`pos "${v.pos}" is not one of the allowed tags`);
    const form = (v.f ?? v.w).trim();
    if (!new RegExp(`(^|[^A-Za-z])${esc(form)}([^A-Za-z]|$)`, "i").test(v.ex)) e(`example does not contain "${form}" (set f to the exact form used)`);
    const words = v.ex.trim().split(/\s+/).length;
    if (words > 16) e(`example has ${words} words (max 16)`);
    if (!/[.?!]$/.test(v.ex.trim())) e("example must end with . ? or !");
    const marked = v.order.filter((c) => /\[[^\]]+\]/.test(c));
    if (marked.length !== 1) e(`order needs exactly one [ ] chunk (has ${marked.length})`);
    if (v.order.some((c) => !c.trim())) e("empty order chunk");
    if (v.order.length > 8) e("order has more than 8 chunks");
    if (/[A-Za-z]{3,}/.test(v.order.join(" ").replace(/\[[^\]]*\]/g, "")) && !/[A-Z]{2,}|\d/.test(v.order.join(" "))) e("order chunks should be Korean");
    if (!/[가-힣]/.test(v.ko) || !/[가-힣]/.test(v.exKo)) e("ko and exKo must be Korean");
  }
}
console.log(`Vocabulary: ${total} entries in ${files.length} files`, bySet);
for (const x of errors.slice(0, 200)) console.log(`ERROR ${x}`);
console.log(`${errors.length} errors`);
process.exit(errors.length ? 1 : 0);
