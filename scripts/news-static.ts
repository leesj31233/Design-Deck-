/**
 * NAYSOR News as static files, built from a local intelligence pack, for a deployment that serves them itself
 * (public/news-data). Same public filter as the server feed (publicItem / publicBrief); pictures become files.
 *   node scripts/news-static.mjs <pack.json> <out dir>
 * The output holds data: it is written outside git (public/news-data is ignored) and only deployed.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readPack } from "@/lib/paperflow/intel/repository";
import { publicBrief, publicItem, withPublicItems } from "@/lib/paperflow/intel/public-feed";
import { REGISTRY_BRIEF } from "@/lib/paperflow/intel/registry";

const [packPath, out] = process.argv.slice(2);
if (!packPath || !out) throw new Error("usage: news-static <pack.json> <out dir>");
const PART = 250, BASE = "/news-data";
const raw = JSON.parse(readFileSync(packPath, "utf8")) as { items: unknown[]; briefs?: unknown[] };
// readPack takes 40 briefings at a time (one delivery); a whole base has more, so they go in groups.
const pack = readPack(JSON.stringify({ ...raw, briefs: [] }));
const plain = raw.briefs ?? [];
for (let start = 0; start < plain.length; start += 40) pack.briefs = [...(pack.briefs ?? []), ...(readPack(JSON.stringify({ items: [], briefs: plain.slice(start, start + 40) })).briefs ?? [])];
const stamp = Date.now().toString(36), at = pack.generatedAt;
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "covers"), { recursive: true }); mkdirSync(join(out, "fig"), { recursive: true }); mkdirSync(join(out, "v", stamp), { recursive: true });

const ext = (type: string) => type === "image/png" ? "png" : type === "image/jpeg" ? "jpg" : "webp";
function save(dataUrl: string, dir: string, name: string) {
  const match = /^data:(image\/[\w+]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  const file = `${name}.${ext(match[1])}`;
  writeFileSync(join(out, dir, file), Buffer.from(match[2], "base64"));
  return `${BASE}/${dir}/${file}`;
}

const covers: Record<string, string> = {};
const items = pack.items.flatMap(item => {
  const shown = publicItem(item, "", item.date ?? at, Boolean(item.cover), (id, _when, figure) => {
    const src = item.dossier?.figures?.[figure]?.src ?? "";
    return save(src, "fig", `${id}-${figure}`) ?? "";
  });
  if (!shown) return [];
  if (item.cover) { const url = save(item.cover, "covers", item.id); if (url) covers[item.id] = url; }
  if (shown.dossier?.figures) shown.dossier.figures = shown.dossier.figures.filter(figure => figure.src);
  return [{ ...shown, hasCover: covers[item.id] ? true : undefined }];
}).sort((a, b) => a.id.localeCompare(b.id));
const ids = new Set(items.map(item => item.id));
const briefs = (pack.briefs ?? []).flatMap(raw => { const brief = publicBrief(raw); return brief ? [brief.id === REGISTRY_BRIEF ? withPublicItems(brief, ids) : brief] : []; });

const parts: string[] = [];
for (let start = 0, n = 0; start < Math.max(items.length, 1); start += PART, n++) {
  const slice = items.slice(start, start + PART), here = new Set(slice.map(item => item.id));
  const body = { generatedAt: at, part: n, items: slice, briefs: n === 0 ? briefs : [], covers: Object.fromEntries(Object.entries(covers).filter(([id]) => here.has(id))) };
  writeFileSync(join(out, "v", stamp, `part-${n}.json`), JSON.stringify(body));
  parts.push(`${BASE}/v/${stamp}/part-${n}.json`);
}
// builtAt: packs delivered to the store after this moment form the delta the page lays over this copy.
writeFileSync(join(out, "manifest.json"), JSON.stringify({ version: stamp, generatedAt: at, builtAt: new Date().toISOString(), total: items.length, parts }));
console.log(JSON.stringify({ version: stamp, items: items.length, briefs: briefs.length, covers: Object.keys(covers).length, parts: parts.length }));
