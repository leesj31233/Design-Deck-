/**
 * Word book engine: daily new words, spaced review, retrieval tests.
 *
 * How a word is learned (evidence-based, kept simple; every step is typed — the word must come out of memory):
 * - First meeting: only the Korean meaning is shown and the learner types the English word (generation effect:
 *   trying first, even wrongly, makes the answer stick better — Slamecka & Graf 1978; Kornell et al. 2009).
 *   Two hints at most: half the letters, then the example sentence. Pass shows the answer.
 * - A miss or a pass shows the word with its example and audio, and the learner types it once to go on; the word
 *   comes back a few cards later in the example's context until it is recalled (successive relearning;
 *   Rawson & Dunlosky 2011).
 * - End of a block of 10: each word again from its example's Korean, the word's chunk blanked (retrieval practice;
 *   Roediger & Karpicke 2006). This answer sets the first interval.
 * - Review: due words on an FSRS schedule (spacing effect; Cepeda et al. 2006), from the meaning or from the
 *   example in turn; frequently missed words ("leeches") rotate into each day's review even before they are due.
 * - Basic and advanced words are mixed (interleaving); past the daily goal the mix leans to harder words.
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

/** One typed recall: from the Korean meaning, or from the example's Korean with the word's chunk blanked. */
export type VocabStep = {
  kind: "recall";
  id: string;
  prompt: "meaning" | "context";
  /** The first meeting with a new word (does not set the schedule). */
  intro?: boolean;
  review?: boolean;
  /** A re-ask after a miss in this session. */
  retry?: number;
};

/** Leeches: words missed again and again. */
export function isLeech(c: VocabCard | undefined): boolean {
  return !!c && (c.lapses >= 3 || (c.wrong >= 3 && c.wrong > c.right));
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h;
}

/**
 * Basic (기초) and advanced (심화) words, about 4,000 each. Basic: everyday words, spoken expressions, the first
 * half of feelings and phrasal verbs, and the 1,300 most frequent BIG VOCA words. Advanced: the rest of BIG VOCA,
 * the other feelings and phrasal verbs, business, engineering, science and math.
 */
export function tierOf(e: VocabEntry): "basic" | "advanced" {
  if (e.set === "daily" || e.set === "expression") return "basic";
  if (e.set === "bigvoca") return e.rank <= 1300 ? "basic" : "advanced";
  if (e.set === "emotion") return e.rank <= 250 ? "basic" : "advanced";
  if (e.set === "phrasal") return e.rank <= 200 ? "basic" : "advanced";
  return "advanced";
}

/** Inside each tier, everyday conversation first, interleaving kinds (mixing kinds helps them stick). */
const BASIC_WEAVE: [string, number][] = [["daily", 3], ["expression", 2], ["emotion", 1], ["phrasal", 1], ["bigvoca", 3]];
const ADVANCED_WEAVE: [string, number][] = [["bigvoca", 4], ["emotion", 1], ["phrasal", 1], ["business", 2], ["engineering", 1], ["science", 1], ["math", 1]];

function weave(list: VocabEntry[], plan: [string, number][]): VocabEntry[] {
  const lists = plan.map(([set, w]) => ({ items: list.filter((e) => e.set === set).sort((a, b) => a.rank - b.rank), w }));
  const out: VocabEntry[] = [];
  while (lists.some((l) => l.items.length)) for (const l of lists) out.push(...l.items.splice(0, l.w));
  return out;
}

/**
 * Words never taught, in teaching order. "all" mixes basic and advanced words: `advancedShare` of each ten are
 * advanced (default 3 in 10; past the daily goal the caller raises it so extra words get harder). "basic" and
 * "advanced" keep to one tier; a set name keeps to that set.
 */
export function newWordQueue(state: VocabState, entries: VocabEntry[], advancedShare = 0.3): VocabEntry[] {
  const fresh = entries.filter((e) => !state.cards[e.id]);
  if (state.focus !== "all" && state.focus !== "basic" && state.focus !== "advanced") return fresh.filter((e) => e.set === state.focus).sort((a, b) => a.rank - b.rank);
  const basic = weave(fresh.filter((e) => tierOf(e) === "basic"), BASIC_WEAVE);
  const advanced = weave(fresh.filter((e) => tierOf(e) === "advanced"), ADVANCED_WEAVE);
  if (state.focus === "basic") return basic;
  if (state.focus === "advanced") return advanced;
  const out: VocabEntry[] = [];
  const nAdv = Math.round(Math.min(1, Math.max(0, advancedShare)) * 10);
  while (basic.length || advanced.length) {
    out.push(...basic.splice(0, 10 - nAdv), ...advanced.splice(0, nAdv));
    if (!basic.length) out.push(...advanced.splice(0));
    if (!advanced.length) out.push(...basic.splice(0));
  }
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
  /** Share of advanced words among new ones (0–1). */
  advancedShare?: number;
}

/** Frequently missed words that were not practised in the last two days: they rotate into review before they are due. */
export function rotatingLeeches(state: VocabState, now: number, limit = 8): string[] {
  return Object.entries(state.cards)
    .filter(([, c]) => isLeech(c) && c.due > now && (!c.lastReview || now - c.lastReview > 2 * DAY_MS))
    .sort(([, a], [, b]) => (a.lastReview ?? 0) - (b.lastReview ?? 0))
    .slice(0, limit)
    .map(([id]) => id);
}

/**
 * Builds the steps: reviews first (due words, then a few rotating leeches), then new words in blocks of 10:
 * every word is asked inside its example sentence (blank in the English, the meaning shown in the Korean read in
 * English order), first on meeting it, then the whole block again in a shuffled order.
 */
export function buildVocabSession(state: VocabState, entries: VocabEntry[], byId: Record<string, VocabEntry>, now: number, spec: VocabSessionSpec): VocabStep[] {
  const steps: VocabStep[] = [];
  const reviews = spec.leechesOnly
    ? Object.keys(state.cards).filter((id) => byId[id] && isLeech(state.cards[id]))
    : [...dueCards(state, now), ...rotatingLeeches(state, now)].filter((id, k, all) => byId[id] && all.indexOf(id) === k);
  for (const id of reviews.slice(0, spec.reviewCount)) {
    const c = state.cards[id];
    void c;
    steps.push({ kind: "recall", id, review: true, prompt: "context" });
  }
  if (spec.leechesOnly) return steps;
  const fresh = newWordQueue(state, entries, spec.advancedShare).slice(0, spec.newCount);
  for (let b = 0; b < fresh.length; b += 10) {
    const block = fresh.slice(b, b + 10);
    for (const e of block) steps.push({ kind: "recall", id: e.id, prompt: "context", intro: true });
    // The block again from the examples, in a shuffled order so position does not give the answer.
    for (const e of [...block].sort((x, y) => hash(`${x.id}:r`) - hash(`${y.id}:r`))) steps.push({ kind: "recall", id: e.id, prompt: "context" });
  }
  return steps;
}

/** Hint 1: about half of the letters, the rest as underscores ("air____" → "a_r_o_t" style keeps the shape). */
export function halfHint(entry: VocabEntry): string {
  const word = entry.f ?? entry.w;
  let k = 0;
  return word.replace(/[A-Za-z]/g, (ch) => (k++ % 2 === 0 ? ch : "_"));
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

/**
 * Typed recall. From the meaning, the headword or any simple form is right. From the example (`context`), the
 * sentence decides the form: "riding" in "I enjoy riding my bike" — the bare headword or another form is "close"
 * (right word, wrong form). One slip on a long word is "close" too.
 */
export function checkRecall(entry: VocabEntry, typed: string, prompt: "meaning" | "context" = "meaning"): RecallVerdict {
  const t = norm(typed);
  if (!t) return "wrong";
  const exact = norm(entry.f ?? entry.w);
  const family = [...forms(entry.w), ...(entry.f ? [norm(entry.f)] : [])];
  if (prompt === "context") {
    if (t === exact) return "correct";
    if (family.includes(t)) return "close";
  } else if (family.includes(t)) return "correct";
  if (exact.length >= 5 && Math.min(lev(t, exact), lev(t, norm(entry.w))) <= 1) return "close";
  return "wrong";
}

/** Why a "close" answer was close: the right word in the wrong form, or a spelling slip. */
export function closeReason(entry: VocabEntry, typed: string): "form" | "spelling" {
  return forms(entry.w).includes(norm(typed)) || norm(typed) === norm(entry.w) ? "form" : "spelling";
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
 * Applies one typed answer. The first meeting (`intro`) creates the card and counts as today's new word but does not
 * set the schedule — the end-of-block recall does. `firstTry` is false for re-asks inside a session, which never
 * change the schedule twice. A hint turns a right answer into "close" (Hard).
 */
export function recordVocab(state: VocabState, id: string, opts: { intro?: boolean }, verdict: RecallVerdict, now: number, firstTry = true): VocabState {
  const day = dayKey(now);
  const d: VocabDay = { ...(state.days[day] ?? { newCount: 0, reviews: 0, correct: 0, wrong: 0 }) };
  const prev = state.cards[id];
  let card: VocabCard = prev ?? { ...newFsrsState(), due: now, introduced: now, right: 0, wrong: 0 };
  if (!prev) d.newCount++;
  const ok = verdict !== "wrong";
  if (ok) d.correct++;
  else d.wrong++;
  card = { ...card, right: card.right + (ok ? 1 : 0), wrong: card.wrong + (ok ? 0 : 1), lastWrong: ok ? card.lastWrong : now };
  if (!opts.intro && firstTry) {
    const g: Grade = verdict === "correct" ? 3 : verdict === "close" ? 2 : 1;
    const r = reviewFsrs(card, g, now);
    const days = g === 1 ? 10 / 1440 : intervalForRetention(r.state.stability);
    card = { ...card, ...r.state, due: now + Math.max(days, g === 1 ? 10 / 1440 : 0.5) * DAY_MS };
    if (prev && prev.reps > 0) d.reviews++;
  }
  return { ...state, cards: { ...state.cards, [id]: card }, days: { ...state.days, [day]: d } };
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
