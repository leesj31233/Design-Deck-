import { describe, expect, it } from "vitest";
import type { VocabEntry } from "@/engflow/content/vocab/types";
import {
  blankOrder, buildVocabSession, checkRecall, clozeSentence, createVocabState, dueCards, isLeech, recordVocab, vocabStats,
} from "@/engflow/core/vocab";

const DAY = 86_400_000;
const mk = (i: number, w: string, ex: string, order: string[], extra: Partial<VocabEntry> = {}): VocabEntry => ({
  id: `bv${String(i).padStart(4, "0")}`, w, pos: "n.", ko: `뜻${i}`, ex, exKo: `예문${i}`, order, set: "bigvoca", rank: i, ...extra,
});
const airport = mk(1, "airport", "I arrived at the airport early.", ["나는", "도착했다", "[공항]에", "일찍"], { ko: "공항" });
const arrive = mk(2, "arrive", "We arrived at the plant at nine.", ["우리는", "[도착했다]", "공장에", "9시에"], { pos: "v.", f: "arrived", ko: "도착하다" });
const takeOff = mk(3, "take off", "The plane took off on time.", ["그 비행기는", "[이륙했다]", "제시간에"], { pos: "phr.v.", f: "took off", ko: "이륙하다", set: "phrasal", id: "pv0001" });
const many = Array.from({ length: 30 }, (_, i) => mk(10 + i, `word${i}`, `This is word${i} here.`, ["이것은", `[단어${i}]이다`]));
const ALL = [airport, arrive, takeOff, ...many];
const BY = Object.fromEntries(ALL.map((e) => [e.id, e]));

describe("word book", () => {
  it("shows the example with the word blanked, and the Korean in English order with its chunk blanked", () => {
    expect(clozeSentence(airport)).toBe("I arrived at the ____ early.");
    expect(clozeSentence(takeOff)).toBe("The plane ____ on time.");
    expect(blankOrder(airport)).toEqual(["나는", "도착했다", "(  )에", "일찍"]);
  });

  it("accepts the headword, the example's form and simple inflections; one slip on a long word is close", () => {
    expect(checkRecall(arrive, "arrived")).toBe("correct");
    expect(checkRecall(arrive, "Arrive")).toBe("correct");
    expect(checkRecall(takeOff, "took off")).toBe("correct");
    expect(checkRecall(takeOff, "take off")).toBe("correct");
    expect(checkRecall(airport, "airpot")).toBe("close");
    expect(checkRecall(airport, "station")).toBe("wrong");
    expect(checkRecall(airport, "")).toBe("wrong");
  });

  it("a block of new words is taught, checked for meaning a few cards later, then recalled at the end", () => {
    const steps = buildVocabSession(createVocabState(), ALL, BY, 0, { newCount: 10, reviewCount: 0 });
    const learn = steps.filter((s) => s.kind === "learn").map((s) => s.id);
    expect(learn).toHaveLength(10);
    expect(steps.filter((s) => s.kind === "meaning")).toHaveLength(10);
    expect(steps.filter((s) => s.kind === "recall")).toHaveLength(10);
    // Every recall comes after every learn card of its block; each meaning check comes after its own learn card.
    const lastLearn = steps.map((s) => s.kind).lastIndexOf("learn");
    expect(steps.findIndex((s) => s.kind === "recall")).toBeGreaterThan(lastLearn);
    for (const id of learn) expect(steps.findIndex((s) => s.kind === "meaning" && s.id === id)).toBeGreaterThan(steps.findIndex((s) => s.kind === "learn" && s.id === id));
    // Meaning options: four, the right one among them.
    const m = steps.find((s) => s.kind === "meaning")!;
    if (m.kind === "meaning") {
      expect(m.options).toHaveLength(4);
      expect(m.options[m.answer]).toBe(BY[m.id].ko);
    }
  });

  it("a recalled word is scheduled days ahead, a missed one minutes ahead; repeated misses make a leech", () => {
    let s = createVocabState();
    s = recordVocab(s, airport.id, "learn", "seen", 0);
    s = recordVocab(s, airport.id, "recall", "correct", 1000);
    expect(s.cards[airport.id].due).toBeGreaterThan(1000 + DAY / 2);
    s = recordVocab(s, arrive.id, "learn", "seen", 0);
    s = recordVocab(s, arrive.id, "recall", "wrong", 1000);
    expect(s.cards[arrive.id].due).toBeLessThan(1000 + DAY / 24);
    expect(dueCards(s, 1000 + DAY / 24)).toContain(arrive.id);
    // A re-ask inside the session does not move the schedule again.
    const before = s.cards[arrive.id].due;
    s = recordVocab(s, arrive.id, "recall", "correct", 2000, false);
    expect(s.cards[arrive.id].due).toBe(before);
    for (let k = 0; k < 3; k++) s = recordVocab(s, arrive.id, "recall", "wrong", (k + 2) * DAY);
    expect(isLeech(s.cards[arrive.id])).toBe(true);
    const leech = buildVocabSession(s, ALL, BY, 10 * DAY, { newCount: 0, reviewCount: 10, leechesOnly: true });
    expect(leech.map((x) => x.id)).toEqual([arrive.id]);
  });

  it("counts today's new words against the daily goal, the streak and the most-missed words", () => {
    let s = createVocabState();
    for (const e of many.slice(0, 5)) s = recordVocab(s, e.id, "learn", "seen", 0);
    s = recordVocab(s, many[0].id, "recall", "wrong", 0);
    const st = vocabStats(s, ALL, 0);
    expect(st.today.newCount).toBe(5);
    expect(st.goal).toBe(50);
    expect(st.learned).toBe(5);
    expect(st.streakDays).toBe(1);
    expect(st.missed[0].id).toBe(many[0].id);
    expect(st.bySet.bigvoca.learned).toBe(5);
  });
});
