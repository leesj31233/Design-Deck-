/**
 * Word book engine: daily new words, spaced review, retrieval tests.
 *
 * How a word is learned (evidence-based, kept simple):
 * - Learn: the word with its meaning, one easy example, the example's Korean in English word order, and audio.
 * - Recognise (the same block, a few cards later): read the example, pick the meaning — retrieval practice with
 *   low cost, right after encoding (Roediger & Karpicke 2006, "test-enhanced learning").
 * - Recall (end of the block): the Korean sentence with the word's chunk blanked → type the English word.
 *   Productive recall is the stronger test (generation effect; Karpicke & Roediger 2008). A miss is shown and
 *   re-asked a few cards later until it is recalled once (successive relearning; Rawson & Dunlosky 2011).
 * - Review: due words come back on an FSRS schedule (spacing effect; Cepeda et al. 2006), alternating recall and
 *   meaning checks; words missed again and again ("leeches") are tracked and shown first.
 * - Interleaving: new words are taught in blocks of 10 and reviews are mixed across sets.
 */
import type { VocabEntry } from "../content/vocab/types";
import { DAY_MS, intervalForRetention, newFsrsState, retrievability, reviewFsrs } from "./fsrs";
import type { FsrsState, Grade } from "./types";

export interface VocabCard extends FsrsState {
  due: number;
  /** First time the word was taught. */
  introduced: number;
  right: number;
  wrong: number;
  lastWrong?: number;
}

export interface VocabDay {
  newCount: number;
  reviews: number;
  correct: number;
  wrong: number;
}

export interface VocabState {
  cards: Record<string, VocabCard>;
  days: Record<string, VocabDay>;
  /** Daily new-word goal (default 50). */
  dailyNew: number;
  /** Which set new words come from ("all" mixes BIG VOCA first, then the rest by set). */
  focus: string;
}

export function createVocabState(): VocabState {
  return { cards: {}, days: {}, dailyNew: 50, focus: "all" };
}

export function dayKey(ts: number): string {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/* ───────────── Steps ───────────── */

export type VocabStep =
  | { kind: "learn"; id: string }
  | { kind: "meaning"; id: string; options: string[]; answer: number; review?: boolean }
  | { kind: "recall"; id: string; review?: boolean; retry?: number };

/** Leeches: words missed again and again. */
export function isLeech(c: VocabCard | undefined): boolean {
  return !!c && (c.lapses >= 3 || (c.wrong >= 3 && c.wrong > c.right));
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/** Four meaning options: the right one and three others of the same part of speech, chosen stably. */
export function meaningOptions(entry: VocabEntry, pool: VocabEntry[], seed: string): { options: string[]; answer: number } {
  const pos = entry.pos.split(" ")[0];
  const firstKo = (e: VocabEntry) => e.ko.split(";")[0].trim();
  const own = firstKo(entry);
  const same = pool.filter((e) => e.id !== entry.id && e.pos.split(" ")[0] === pos && firstKo(e) !== own);
  const src = same.length >= 3 ? same : pool.filter((e) => e.id !== entry.id && firstKo(e) !== own);
  const picks: string[] = [];
  let h = hash(`${seed}:${entry.id}`);
  for (let k = 0; picks.length < 3 && k < 50; k++) {
    h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0;
    const ko = firstKo(src[h % src.length]);
    if (!picks.includes(ko) && ko !== own) picks.push(ko);
  }
  const answer = hash(`${seed}:${entry.id}:a`) % 4;
  const options = [...picks];
  options.splice(answer, 0, entry.ko);
  return { options, answer };
}

/**
 * Teaching order for "all": everyday conversation first. Blocks weave everyday words, spoken expressions, feelings,
 * phrasal verbs and BIG VOCA (by frequency) — mixing kinds helps them stick (interleaving) — then work and technical
 * sets follow (business, engineering, science, math).
 */
const WEAVE: [string, number][] = [["daily", 3], ["expression", 2], ["emotion", 2], ["phrasal", 1], ["bigvoca", 2]];
const LATER = ["business", "engineering", "science", "math"];

/** Words never taught, in teaching order: the focus set by rank, or for "all" the conversation-first weave. */
export function newWordQueue(state: VocabState, entries: VocabEntry[]): VocabEntry[] {
  const fresh = entries.filter((e) => !state.cards[e.id]);
  const byRank = (list: VocabEntry[]) => [...list].sort((a, b) => a.rank - b.rank);
  if (state.focus !== "all") return byRank(fresh.filter((e) => e.set === state.focus));
  const lists = WEAVE.map(([set, w]) => ({ items: byRank(fresh.filter((e) => e.set === set)), w }));
  const out: VocabEntry[] = [];
  while (lists.some((l) => l.items.length)) for (const l of lists) out.push(...l.items.splice(0, l.w));
  for (const set of LATER) out.push(...byRank(fresh.filter((e) => e.set === set)));
  return out;
}

/** "I know this one": the word skips teaching and comes back only after a long interval, to confirm. */
export function markKnown(state: VocabState, id: string, now: number): VocabState {
  const card: VocabCard = { stability: 30, difficulty: 3, reps: 1, lapses: 0, lastReview: now, due: now + 30 * DAY_MS, introduced: now, right: 1, wrong: 0 };
  return { ...state, cards: { ...state.cards, [id]: card } };
}

export function dueCards(state: VocabState, now: number): string[] {
  return Object.entries(state.cards)
    .filter(([, c]) => c.due <= now)
    .sort(([, a], [, b]) => Number(isLeech(b)) - Number(isLeech(a)) || retr(a, now) - retr(b, now))
    .map(([id]) => id);
}

function retr(c: VocabCard, now: number): number {
  return c.lastReview ? retrievability((now - c.lastReview) / DAY_MS, c.stability) : 0;
}

export interface VocabSessionSpec {
  /** New words in this session (a block of 10 by default; the daily goal is a target, not a cap). */
  newCount: number;
  /** Due reviews in this session. */
  reviewCount: number;
  /** Only the frequently missed words. */
  leechesOnly?: boolean;
}

/**
 * Builds the steps: reviews first (mixed recall and meaning checks), then new words in blocks of 10:
 * learn → meaning check (interleaved, 3 cards later) → recall at the end of the block.
 */
export function buildVocabSession(state: VocabState, entries: VocabEntry[], byId: Record<string, VocabEntry>, now: number, spec: VocabSessionSpec): VocabStep[] {
  const steps: VocabStep[] = [];
  const due = dueCards(state, now).filter((id) => byId[id] && (!spec.leechesOnly || isLeech(state.cards[id])));
  const reviews = spec.leechesOnly ? Object.keys(state.cards).filter((id) => byId[id] && isLeech(state.cards[id])) : due;
  for (const id of reviews.slice(0, spec.reviewCount)) {
    const c = state.cards[id];
    // Young words alternate meaning checks and recall; settled words are always recalled (the harder, better test).
    if (c.stability < 3 && hash(`${id}:${c.reps}`) % 2 === 0) steps.push({ kind: "meaning", id, review: true, ...meaningOptions(byId[id], entries, `${id}:${c.reps}`) });
    else steps.push({ kind: "recall", id, review: true });
  }
  if (spec.leechesOnly) return steps;
  const fresh = newWordQueue(state, entries).slice(0, spec.newCount);
  for (let b = 0; b < fresh.length; b += 10) {
    const block = fresh.slice(b, b + 10);
    const out: VocabStep[] = [];
    block.forEach((e, i) => {
      out.push({ kind: "learn", id: e.id });
      // The meaning check of the word taught three cards earlier: a short delay before the first retrieval.
      if (i >= 3) out.push({ kind: "meaning", id: block[i - 3].id, ...meaningOptions(block[i - 3], entries, `${block[i - 3].id}:new`) });
    });
    for (const e of block.slice(Math.max(0, block.length - 3))) out.push({ kind: "meaning", id: e.id, ...meaningOptions(e, entries, `${e.id}:new`) });
    // Recall in a shuffled order so position does not give the answer.
    const recall = [...block].sort((x, y) => hash(`${x.id}:r`) - hash(`${y.id}:r`));
    for (const e of recall) out.push({ kind: "recall", id: e.id });
    steps.push(...out);
  }
  return steps;
}

/* ───────────── Answer checking ───────────── */

function norm(s: string): string {
  return s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
}

function lev(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/** Simple inflections of a headword: arrive → arrives, arrived, arriving; take off → took off is covered by f. */
function forms(w: string): string[] {
  const n = norm(w);
  const [head, ...rest] = n.split(" ");
  const tail = rest.length ? ` ${rest.join(" ")}` : "";
  const stem = head.replace(/e$/, "");
  const variants = [head, `${head}s`, `${head}es`, `${head}d`, `${head}ed`, `${stem}ed`, `${stem}ing`, `${head}ing`, head.replace(/y$/, "ies"), head.replace(/y$/, "ied")];
  return [...new Set(variants.map((v) => v + tail))];
}

export type RecallVerdict = "correct" | "close" | "wrong";

/** Typed recall: the headword, the form used in the example, or a simple inflection; one slip on a long word is "close". */
export function checkRecall(entry: VocabEntry, typed: string): RecallVerdict {
  const t = norm(typed);
  if (!t) return "wrong";
  const ok = [...forms(entry.w), ...(entry.f ? [norm(entry.f)] : [])];
  if (ok.includes(t)) return "correct";
  const target = norm(entry.f ?? entry.w);
  if (target.length >= 5 && Math.min(lev(t, target), lev(t, norm(entry.w))) <= 1) return "close";
  return "wrong";
}

/* ───────────── Recording ───────────── */

/** The example sentence with the target blanked: "I arrived at the ____ early." */
export function clozeSentence(entry: VocabEntry): string {
  const form = entry.f ?? entry.w;
  const re = new RegExp(`(^|[^A-Za-z])(${form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?=[^A-Za-z]|$)`, "i");
  return entry.ex.replace(re, (_m, pre: string) => `${pre}____`);
}

/** The order chunks with the target's meaning blanked: 나는 / 도착했다 / ( )에 / 일찍. */
export function blankOrder(entry: VocabEntry): string[] {
  return entry.order.map((c) => c.replace(/\[[^\]]*\]/, "(  )"));
}

/** The order chunks with brackets removed and the target's meaning kept apart for highlighting. */
export function splitOrder(entry: VocabEntry): { text: string; target: boolean }[][] {
  return entry.order.map((c) => {
    const m = c.match(/^(.*)\[([^\]]*)\](.*)$/);
    return m ? [{ text: m[1], target: false }, { text: m[2], target: true }, { text: m[3], target: false }].filter((p) => p.text) : [{ text: c, target: false }];
  });
}

/**
 * Applies one answer. `firstTry` is false for re-asks inside a session (they never change the schedule twice).
 * Learning steps (learn, the meaning check right after) introduce the card; the block's recall sets the first interval.
 */
export function recordVocab(state: VocabState, id: string, step: VocabStep["kind"], verdict: RecallVerdict | "seen", now: number, firstTry = true): VocabState {
  const day = dayKey(now);
  const d: VocabDay = { ...(state.days[day] ?? { newCount: 0, reviews: 0, correct: 0, wrong: 0 }) };
  const prev = state.cards[id];
  let card: VocabCard | undefined = prev;
  if (!prev) {
    card = { ...newFsrsState(), due: now, introduced: now, right: 0, wrong: 0 };
    d.newCount++;
  }
  if (verdict !== "seen" && card) {
    const ok = verdict !== "wrong";
    if (ok) d.correct++;
    else d.wrong++;
    card = { ...card, right: card.right + (ok ? 1 : 0), wrong: card.wrong + (ok ? 0 : 1), lastWrong: ok ? card.lastWrong : now };
    // The schedule moves on recall (and on review meaning checks); a block's first meaning check only introduces.
    const schedules = step === "recall" || (step === "meaning" && prev && prev.reps > 0);
    if (schedules && firstTry) {
      const g: Grade = verdict === "correct" ? (step === "recall" ? 3 : 2) : verdict === "close" ? 2 : 1;
      const r = reviewFsrs(card, g, now);
      const days = g === 1 ? 10 / 1440 : intervalForRetention(r.state.stability);
      card = { ...card, ...r.state, due: now + Math.max(days, g === 1 ? 10 / 1440 : 0.5) * DAY_MS };
      if (prev && prev.reps > 0) d.reviews++;
    }
  }
  return { ...state, cards: card ? { ...state.cards, [id]: card } : state.cards, days: { ...state.days, [day]: d } };
}

/* ───────────── Stats ───────────── */

export interface VocabStats {
  today: VocabDay;
  goal: number;
  due: number;
  learned: number;
  mastered: number;
  leeches: string[];
  streakDays: number;
  accuracy7d: number | null;
  bySet: Record<string, { total: number; learned: number; mastered: number }>;
  /** Most-missed words (wrong count, newest misses first). */
  missed: { id: string; wrong: number; right: number }[];
}

export function vocabStats(state: VocabState, entries: VocabEntry[], now: number): VocabStats {
  const today = state.days[dayKey(now)] ?? { newCount: 0, reviews: 0, correct: 0, wrong: 0 };
  const cards = Object.entries(state.cards);
  const bySet: VocabStats["bySet"] = {};
  const setOf: Record<string, string> = {};
  for (const e of entries) {
    setOf[e.id] = e.set;
    (bySet[e.set] ??= { total: 0, learned: 0, mastered: 0 }).total++;
  }
  let mastered = 0;
  for (const [id, c] of cards) {
    const s = bySet[setOf[id]];
    if (s) s.learned++;
    if (c.stability >= 21) {
      mastered++;
      if (s) s.mastered++;
    }
  }
  let streakDays = 0;
  for (let t = now; ; t -= DAY_MS) {
    const d = state.days[dayKey(t)];
    if (d && d.newCount + d.reviews > 0) streakDays++;
    else if (t !== now) break;
    else continue;
  }
  let c7 = 0;
  let w7 = 0;
  for (let k = 0; k < 7; k++) {
    const d = state.days[dayKey(now - k * DAY_MS)];
    if (d) {
      c7 += d.correct;
      w7 += d.wrong;
    }
  }
  return {
    today,
    goal: state.dailyNew,
    due: dueCards(state, now).length,
    learned: cards.length,
    mastered,
    leeches: cards.filter(([, c]) => isLeech(c)).map(([id]) => id),
    streakDays,
    accuracy7d: c7 + w7 ? Math.round((c7 / (c7 + w7)) * 100) : null,
    bySet,
    missed: cards
      .filter(([, c]) => c.wrong > 0)
      .sort(([, a], [, b]) => b.wrong - a.wrong || (b.lastWrong ?? 0) - (a.lastWrong ?? 0))
      .slice(0, 30)
      .map(([id, c]) => ({ id, wrong: c.wrong, right: c.right })),
  };
}
