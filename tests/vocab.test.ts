import { describe, expect, it } from "vitest";
import type { VocabEntry } from "@/engflow/content/vocab/types";
import {
  blankOrder, buildVocabSession, checkRecall, closeReason, clozeSentence, createVocabState, dueCards, halfHint, isLeech, newWordQueue, recordVocab,
  rotatingLeeches, tierOf, vocabStats,
} from "@/engflow/core/vocab";

const DAY = 86_400_000;
const mk = (i: number, w: string, ex: string, order: string[], extra: Partial<VocabEntry> = {}): VocabEntry => ({
  id: `bv${String(i).padStart(4, "0")}`, w, pos: "n.", ko: `뜻${i}`, ex, exKo: `예문${i}`, order, set: "bigvoca", rank: i, ...extra,
});
const airport = mk(1, "airport", "I arrived at the airport early.", ["나는", "도착했다", "[공항]에", "일찍"], { ko: "공항" });
const ride = mk(2, "ride", "I enjoy riding my bike on weekends.", ["나는", "즐긴다", "내 자전거를 [타는 것]을", "주말마다"], { pos: "v.", f: "riding", ko: "타다" });
const takeOff = mk(3, "take off", "The plane took off on time.", ["그 비행기는", "[이륙했다]", "제시간에"], { pos: "phr.v.", f: "took off", ko: "이륙하다", set: "phrasal", id: "pv0001" });
const many = Array.from({ length: 30 }, (_, i) => mk(10 + i, `word${i}`, `This is word${i} here.`, ["이것은", `[단어${i}]이다`]));
const ALL = [airport, ride, takeOff, ...many];
const BY = Object.fromEntries(ALL.map((e) => [e.id, e]));

describe("word learning: type the word", () => {
  it("shows the example with the word blanked, the Korean in English order blanked, and a half-letters hint", () => {
    expect(clozeSentence(airport)).toBe("I arrived at the ____ early.");
    expect(clozeSentence(takeOff)).toBe("The plane ____ on time.");
    expect(blankOrder(airport)).toEqual(["나는", "도착했다", "(  )에", "일찍"]);
    expect(halfHint(airport)).toBe("a_r_o_t");
    expect(halfHint(ride)).toBe("r_d_n_");
  });

  it("from the meaning any form is right; from the example the sentence decides the form (ride → riding)", () => {
    expect(checkRecall(ride, "ride")).toBe("correct");
    expect(checkRecall(ride, "riding")).toBe("correct");
    expect(checkRecall(ride, "riding", "context")).toBe("correct");
    expect(checkRecall(ride, "ride", "context")).toBe("close");
    expect(closeReason(ride, "ride")).toBe("form");
    expect(checkRecall(takeOff, "took off", "context")).toBe("correct");
    expect(checkRecall(airport, "airpot")).toBe("close");
    expect(closeReason(airport, "airpot")).toBe("spelling");
    expect(checkRecall(airport, "station")).toBe("wrong");
    expect(checkRecall(airport, "")).toBe("wrong");
  });

  it("every step is a sentence: a block of new words met in their examples, then the whole block again shuffled", () => {
    const steps = buildVocabSession(createVocabState(), ALL, BY, 0, { newCount: 10, reviewCount: 0 });
    expect(steps).toHaveLength(20);
    expect(steps.every((s) => s.prompt === "context")).toBe(true);
    expect(steps.slice(0, 10).every((s) => s.intro)).toBe(true);
    expect(steps.slice(10).every((s) => s.prompt === "context" && !s.intro)).toBe(true);
    expect(new Set(steps.slice(10).map((s) => s.id))).toEqual(new Set(steps.slice(0, 10).map((s) => s.id)));
  });

  it("the first meeting introduces a word without scheduling it; the example recall schedules it", () => {
    let s = createVocabState();
    s = recordVocab(s, airport.id, { intro: true }, "wrong", 0);
    expect(s.days["1970-01-01"]?.newCount ?? Object.values(s.days)[0].newCount).toBe(1);
    expect(s.cards[airport.id].reps).toBe(0);
    s = recordVocab(s, airport.id, {}, "correct", 1000);
    expect(s.cards[airport.id].reps).toBe(1);
    expect(s.cards[airport.id].due).toBeGreaterThan(1000 + DAY / 2);
  });

  it("a miss comes back in minutes, a re-ask does not move the schedule twice, repeated misses make a leech that rotates in", () => {
    let s = createVocabState();
    s = recordVocab(s, ride.id, {}, "wrong", 1000);
    expect(s.cards[ride.id].due).toBeLessThan(1000 + DAY / 24);
    const before = s.cards[ride.id].due;
    s = recordVocab(s, ride.id, {}, "correct", 2000, false);
    expect(s.cards[ride.id].due).toBe(before);
    for (let k = 0; k < 3; k++) s = recordVocab(s, ride.id, {}, "wrong", (k + 2) * DAY);
    expect(isLeech(s.cards[ride.id])).toBe(true);
    // Not due yet, not practised for days: it rotates into review anyway.
    s = { ...s, cards: { ...s.cards, [ride.id]: { ...s.cards[ride.id], due: 30 * DAY, lastReview: 5 * DAY } } };
    expect(dueCards(s, 10 * DAY)).not.toContain(ride.id);
    expect(rotatingLeeches(s, 10 * DAY)).toContain(ride.id);
    const steps = buildVocabSession(s, ALL, BY, 10 * DAY, { newCount: 0, reviewCount: 10 });
    expect(steps.map((x) => x.id)).toContain(ride.id);
  });

  it("basic and advanced words are mixed by the advanced share", () => {
    const words = [
      ...Array.from({ length: 20 }, (_, i) => mk(100 + i, `b${i}`, `This is b${i} here.`, ["[b]"], { set: "daily", id: `dl${i}`, rank: i + 1 })),
      ...Array.from({ length: 20 }, (_, i) => mk(2000 + i, `a${i}`, `This is a${i} here.`, ["[a]"], { rank: 2000 + i })),
    ];
    expect(tierOf(words[0])).toBe("basic");
    expect(tierOf(words[25])).toBe("advanced");
    const mix = newWordQueue(createVocabState(), words, 0.3).slice(0, 10);
    expect(mix.filter((e) => tierOf(e) === "advanced")).toHaveLength(3);
    const harder = newWordQueue(createVocabState(), words, 0.6).slice(0, 10);
    expect(harder.filter((e) => tierOf(e) === "advanced")).toHaveLength(6);
  });

  it("counts today's new words against the daily goal of 50, the streak and the most-missed words", () => {
    let s = createVocabState();
    for (const e of many.slice(0, 5)) s = recordVocab(s, e.id, { intro: true }, "correct", 0);
    s = recordVocab(s, many[0].id, {}, "wrong", 0);
    const st = vocabStats(s, ALL, 0);
    expect(st.today.newCount).toBe(5);
    expect(st.goal).toBe(50);
    expect(st.learned).toBe(5);
    expect(st.streakDays).toBe(1);
    expect(st.missed[0].id).toBe(many[0].id);
  });
});
