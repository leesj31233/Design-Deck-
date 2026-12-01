import { createHash } from "node:crypto";
import { readPack } from "@/lib/paperflow/intel/repository";
import { publicBrief, publicItem, withPublicItems } from "@/lib/paperflow/intel/public-feed";
import { REGISTRY_BRIEF } from "@/lib/paperflow/intel/registry";
import type { IntelBrief, IntelItem, IntelPack } from "@/lib/paperflow/intel/types";
import { blobBase, listBlobs, putBlob, readBlobJson, type BlobEntry } from "./blob";

/**
 * NAYSOR News on its own (no Supabase). Two layers:
 *  - the copy deployed with the site (/news-data): the whole public base as of `builtAt`;
 *  - Vercel Blob: every pack the research routine delivered (inbox/, unlisted: raw, with NAYSOR's internal
 *    sections) and a public "delta" (delta/) of what arrived after `builtAt`, which the page lays over the copy.
 * Redeploying the copy (scripts/news-static) folds the delta in; the delta then starts again from the new copy.
 */
export type StaticManifest = { version: string; builtAt?: string; generatedAt: string; total: number; parts: string[] };
type StaticPart = { items: IntelItem[]; briefs: IntelBrief[]; covers: Record<string, string> };
export type Delta = { base: string; version: string; builtAt: string; items: IntelItem[]; briefs: IntelBrief[]; covers: Record<string, string> };
export type DeltaManifest = { base: string; version: string; url: string; items: number; builtAt: string };

export async function staticCopy(origin: string) {
  const response = await fetch(`${origin}/news-data/manifest.json?t=${Date.now()}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`static copy ${response.status}`);
  const manifest = await response.json() as StaticManifest;
  return { manifest, parts: () => Promise.all(manifest.parts.map(async part => (await fetch(`${origin}${part}`)).json() as Promise<StaticPart>)) };
}

/** Delivered packs, oldest first. */
export async function inbox(): Promise<{ entry: BlobEntry; pack: IntelPack }[]> {
  const entries = (await listBlobs("inbox/")).sort((a, b) => a.uploadedAt.localeCompare(b.uploadedAt));
  const out: { entry: BlobEntry; pack: IntelPack }[] = [];
  for (let at = 0; at < entries.length; at += 8) out.push(...await Promise.all(entries.slice(at, at + 8).map(async entry => ({ entry, pack: readPack(JSON.stringify(await readBlobJson<unknown>(entry.url))) }))));
  return out;
}

/** A delivered pack goes into the inbox as it came (it carries the internal sections the page never shows). */
export async function receive(body: string) {
  const pack = readPack(body);
  const stored = await putBlob(`inbox/${pack.id.replace(/[^\w.-]/g, "-")}.json`, body, { contentType: "application/json", random: true });
  return { pack, stored };
}

/** Items and briefings of several packs, the later delivery winning (an item keeps English and a cover it had). */
function merged(packs: IntelPack[]) {
  const items = new Map<string, IntelItem>(), briefs = new Map<string, IntelBrief>();
  for (const pack of packs) {
    for (const item of pack.items) { const before = items.get(item.id); items.set(item.id, before ? { ...item, en: item.en ?? before.en, cover: item.cover ?? before.cover } : item); }
    for (const brief of pack.briefs ?? []) {
      const before = briefs.get(brief.id);
      if (brief.id === "__glossary__" && before) { try { brief.body = JSON.stringify([...new Map([...JSON.parse(before.body), ...JSON.parse(brief.body)].map((term: { term: string }) => [term.term, term])).values()]); } catch { /* the newer list alone */ } }
      briefs.set(brief.id, brief);
    }
  }
  return { items, briefs };
}

const ext = (type: string) => type === "image/png" ? "png" : type === "image/jpeg" ? "jpg" : "webp";
async function upload(dataUrl: string, folder: string, name: string, known: Record<string, string>) {
  const match = /^data:(image\/[\w+]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  const path = `${folder}/${name}-${createHash("sha1").update(match[2]).digest("hex").slice(0, 10)}.${ext(match[1])}`;
  if (!known[path]) known[path] = (await putBlob(path, Buffer.from(match[2], "base64"), { contentType: match[1] })).url;
  return known[path];
}

/** Rebuild the public delta: packs delivered after the deployed copy was built, filtered like the server feed. */
export async function rebuildDelta(origin: string) {
  const copy = await staticCopy(origin), since = copy.manifest.builtAt ?? copy.manifest.generatedAt;
  const fresh = (await inbox()).filter(({ entry }) => entry.uploadedAt > since).map(({ pack }) => pack);
  const { items, briefs } = merged(fresh);
  let media: Record<string, string> = {};
  try { media = await readBlobJson<Record<string, string>>(`${blobBase()}/delta/media.json`); } catch { /* first delta */ }
  const covers: Record<string, string> = {}, shown: IntelItem[] = [];
  for (const item of items.values()) {
    const figures = new Map<number, string>();
    for (const [index, figure] of (item.dossier?.figures ?? []).entries()) if (figure.src.startsWith("data:")) { const url = await upload(figure.src, "fig", `${item.id}-${index}`, media); if (url) figures.set(index, url); }
    const cover = item.cover ? await upload(item.cover, "covers", item.id, media) : null;
    const at = item.updatedAt ?? item.date ?? new Date().toISOString();
    const out = publicItem(item, origin, at, Boolean(cover), (_id, _when, index) => figures.get(index) ?? "");
    if (!out) continue;
    if (out.dossier?.figures) out.dossier.figures = out.dossier.figures.filter(figure => figure.src);
    if (cover) covers[item.id] = cover;
    shown.push(out);
  }
  // The registry keeps organisations that have a public item in the copy or in the delta.
  const ids = new Set(shown.map(item => item.id));
  if (briefs.has(REGISTRY_BRIEF)) for (const part of await copy.parts()) for (const item of part.items) ids.add(item.id);
  // A glossary delivered now adds to the copy's glossary instead of replacing it.
  if (briefs.has("__glossary__")) { const base = (await copy.parts())[0]?.briefs.find(brief => brief.id === "__glossary__"); if (base) briefs.set("__glossary__", merged([{ format: "paperflow-intel", version: 1, id: "g", generatedAt: "", items: [], briefs: [base, briefs.get("__glossary__")!] }]).briefs.get("__glossary__")!); }
  const publicBriefs = [...briefs.values()].flatMap(raw => { const brief = publicBrief(raw); return brief ? [brief.id === REGISTRY_BRIEF ? withPublicItems(brief, ids) : brief] : []; });
  const version = `${copy.manifest.version}.${Date.now().toString(36)}`, builtAt = new Date().toISOString();
  const delta: Delta = { base: copy.manifest.version, version, builtAt, items: shown, briefs: publicBriefs, covers };
  const file = await putBlob(`delta/v/${version}.json`, JSON.stringify(delta), { contentType: "application/json" });
  await putBlob("delta/media.json", JSON.stringify(media), { contentType: "application/json", maxAge: 60 });
  const manifest: DeltaManifest = { base: delta.base, version, url: file.url, items: shown.length, builtAt };
  await putBlob("delta/manifest.json", JSON.stringify(manifest), { contentType: "application/json", maxAge: 60 });
  return manifest;
}

const pick = (item: IntelItem) => ({ id: item.id, kind: item.kind, title: item.title, titleKo: item.titleKo, url: item.url, date: item.date, org: item.org, classes: item.classes, update: (item as { update?: unknown }).update, updated_at: item.updatedAt });

/** What the research routine reads before a run (the same shape as /api/intel/state). */
export async function routineState(origin: string, full: string[]) {
  const copy = await staticCopy(origin), parts = await copy.parts(), since = copy.manifest.builtAt ?? copy.manifest.generatedAt;
  const delivered = await inbox();
  const all = merged(delivered.map(({ pack }) => pack)), fresh = merged(delivered.filter(({ entry }) => entry.uploadedAt > since).map(({ pack }) => pack));
  const copyItems = new Map(parts.flatMap(part => part.items).map(item => [item.id, item])), copyBriefs = new Map((parts[0]?.briefs ?? []).map(brief => [brief.id, brief]));
  if (full.length) {
    const items = full.filter(id => !id.startsWith("brief:")).flatMap(id => { const item = all.items.get(id) ?? copyItems.get(id); return item ? [item] : []; });
    const briefs = full.filter(id => id.startsWith("brief:")).flatMap(id => { const brief = all.briefs.get(id.slice(6)) ?? copyBriefs.get(id.slice(6)); return brief ? [brief] : []; });
    return { items, briefs };
  }
  const items = new Map(copyItems); for (const [id, item] of fresh.items) items.set(id, item);
  const briefs = new Map(copyBriefs); for (const [id, brief] of all.briefs) briefs.set(id, brief);
  const json = <T,>(id: string, fallback: T): T => { try { return JSON.parse(briefs.get(id)?.body ?? "") as T; } catch { return fallback; } };
  const registry = json<{ entities?: { code: string; name: string; aliases?: string[]; category?: string; parentCode?: string; canonicalItemId?: string }[] }>("__registry__", {});
  const prices = json<{ series?: { id: string; name?: string; unit?: string; points?: { date: string; value: number }[] }[] }>("__prices__", {});
  const log = json<Record<string, { lastChecked?: string; lastFound?: string | null }>>("__observer-log__", {});
  return {
    generatedAt: new Date().toISOString(),
    items: [...items.values()].map(pick),
    entities: (registry.entities ?? []).map(({ code, name, aliases, category, parentCode, canonicalItemId }) => ({ code, name, aliases, category, parentCode, canonicalItemId })),
    briefs: [...briefs.values()].filter(brief => !brief.id.startsWith("__")).map(brief => ({ id: brief.id, title: brief.title, period: brief.period, date: brief.date, classes: brief.classes, updatedAt: (brief as { updatedAt?: string }).updatedAt })),
    guides: briefs.get("__guides__")?.body ?? null,
    observers: json<{ id: string }[]>("__observers__", []).map(observer => ({ ...observer, ...log[observer.id] })),
    glossary: json<{ term: string }[]>("__glossary__", []).map(term => term.term),
    prices: (prices.series ?? []).map(series => ({ id: series.id, name: series.name, unit: series.unit, last: series.points?.at(-1) }))
  };
}
