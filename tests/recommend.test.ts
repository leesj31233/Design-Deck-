import { describe, expect, it } from "vitest";
import { createInitialState } from "@/engflow/core/store";
import { recommendations, weakAreas } from "@/engflow/core/recommend";
import { activityByDay, monthGrid, monthSummary } from "@/engflow/core/calendar";
import { createVocabState, markKnown, newWordQueue, recordVocab } from "@/engflow/core/vocab";
import type { AttemptRecord, ErrorCategory } from "@/engflow/core/types";
import type { VocabEntry } from "@/engflow/content/vocab/types";

const NOW = new Date(2026, 11, 15, 12).getTime();
const DAY = 86_400_000;
const attempt = (i: number, at: number, cats: ErrorCategory[], mode: "sentence" | "phrase" = "sentence"): AttemptRecord => ({
  id: `a${i}`, at, questionId: "q", mode, context: "lesson", answer: "x", overall: cats.length ? 60 : 95,
  scores: { meaning: 1, grammar: 1, terminology: 1, organization: 1, comprehensibility: 1 }, errorCategories: cats, hint: 0, responseMs: 30000, firstKeyMs: null, grade: 3, evaluator: "local",
});
const entry = (id: string, set: VocabEntry["set"], rank: number): VocabEntry => ({ id, w: id, pos: "n.", ko: "뜻", ex: `This is ${id}.`, exKo: "예", order: ["[예]"], set, rank });

describe("recommendations from the learner's record", () => {
  it("names the most frequent mistake and the pattern group that trains it, then the daily goals", () => {
    const s = createInitialState(NOW - 30 * DAY);
    s.attempts = [
      ...Array.from({ length: 5 }, (_, i) => attempt(i, NOW - i * DAY, ["article"])),
      ...Array.from({ length: 3 }, (_, i) => attempt(10 + i, NOW - i * DAY, ["preposition"])),
      attempt(20, NOW - 20 * DAY, ["tense", "tense"]), // older than two weeks: ignored
    ];
    expect(weakAreas(s, NOW).map((w) => w.category)).toEqual(["article", "preposition"]);
    const recs = recommendations(s, [entry("dl0001", "daily", 1)], NOW);
    expect(recs[0]).toMatchObject({ kind: "pattern", group: "article", count: 5 });
    expect(recs[1]).toMatchObject({ kind: "pattern", group: "prep" });
    expect(recs.some((r) => r.kind === "lesson")).toBe(true);
    expect(recs.some((r) => r.kind === "vocabNew")).toBe(true);
  });

  it("puts frequently missed and due words before new ones", () => {
    const s = createInitialState(NOW);
    let v = createVocabState();
    v = recordVocab(v, "bv0001", { intro: true }, "wrong", NOW - 5 * DAY);
    for (let k = 0; k < 4; k++) v = recordVocab(v, "bv0001", {}, "wrong", NOW - (4 - k) * DAY);
    s.vocab = v;
    const kinds = recommendations(s, [entry("bv0001", "bigvoca", 1), entry("dl0001", "daily", 1)], NOW).map((r) => r.kind);
    expect(kinds.indexOf("vocabLeech")).toBeLessThan(kinds.indexOf("vocabNew"));
    expect(kinds.indexOf("vocabReview")).toBeLessThan(kinds.indexOf("vocabNew"));
  });
});

describe("word order and 'I know this'", () => {
  it("teaches everyday words first among basic words, with about 3 advanced words in every 10", () => {
    const list = [
      ...Array.from({ length: 4 }, (_, i) => entry(`bv${i}`, "bigvoca", i + 1)),
      ...Array.from({ length: 4 }, (_, i) => entry(`dl${i}`, "daily", i + 1)),
      ...Array.from({ length: 2 }, (_, i) => entry(`xp${i}`, "expression", i + 1)),
      entry("em0", "emotion", 1), entry("pv0", "phrasal", 1), entry("bz0", "business", 1), entry("en0", "engineering", 1),
    ];
    const order = newWordQueue(createVocabState(), list).map((e) => e.id);
    expect(order.slice(0, 3)).toEqual(["dl0", "dl1", "dl2"]);
    expect(order.indexOf("xp0")).toBeLessThan(order.indexOf("bv0"));
    // business and engineering are advanced: mixed into the first ten, after the basic words of that ten.
    expect(order.indexOf("bz0")).toBeGreaterThanOrEqual(7);
    expect(order.indexOf("bz0")).toBeLessThan(10);
  });
  it("a known word leaves the new-word queue and is checked again only weeks later", () => {
    const v = markKnown(createVocabState(), "dl0", NOW);
    expect(newWordQueue(v, [entry("dl0", "daily", 1)])).toEqual([]);
    expect(v.cards.dl0.due).toBeGreaterThan(NOW + 20 * DAY);
  });
});

describe("study calendar", () => {
  it("counts each kind of practice per day and evaluates the month", () => {
    const s = createInitialState(NOW);
    s.attempts = [attempt(1, NOW, ["article"]), attempt(2, NOW, [], "phrase"), attempt(3, NOW - DAY, [])];
    s.vocab = { ...createVocabState(), days: { "2026-12-15": { newCount: 30, reviews: 5, correct: 20, wrong: 5 } } };
    const by = activityByDay(s);
    expect(by["2026-12-15"].counts).toMatchObject({ sentence: 1, phrase: 1, vocabNew: 30, vocabReview: 5 });
    expect(by["2026-12-15"].vocabAccuracy).toBe(80);
    const m = monthSummary(by, 2026, 11);
    expect(m.activeDays).toBe(2);
    expect(m.bestStreak).toBe(2);
    expect(monthGrid(2026, 11).flat().filter(Boolean)).toHaveLength(31);
  });
});
