/**
 * Today's recommendations from the learner's own record: what they get wrong most (last 14 days), which pattern group
 * trains exactly that, the word book's due and frequently missed words, and what has been skipped lately.
 */
import type { ErrorCategory, LearnerState } from "./types";
import type { PatternGroup } from "../content/patterns/types";
import { localDayKey } from "./mastery";
import { dueCards, isLeech, newWordQueue } from "./vocab";
import type { VocabEntry } from "../content/vocab/types";

const DAY = 86_400_000;

/** Which pattern group trains which kind of mistake. */
const GROUP_FOR: Partial<Record<ErrorCategory, PatternGroup>> = {
  article: "article",
  countability: "article",
  preposition: "prep",
  tense: "tense",
  "be-verb": "tense",
  agreement: "tense",
  "verb-form": "to",
  "sentence-structure": "flow",
  "word-order": "clause",
  "missing-content": "flow",
};

const CATEGORY_KO: Partial<Record<ErrorCategory, string>> = {
  article: "관사 (a/an/the)", countability: "셀 수 있는 명사", preposition: "전치사 (to/of/for/at…)", tense: "시제", "be-verb": "be동사",
  agreement: "수 일치", "verb-form": "동사 형태 (to + 동사원형, -ing)", "sentence-structure": "문장 구조", "word-order": "어순", "missing-content": "빠진 내용",
};

export type Recommendation =
  | { kind: "pattern"; group: PatternGroup; count: number; category: ErrorCategory; reasonKo: string }
  | { kind: "lesson"; n: number; reasonKo: string }
  | { kind: "vocabReview"; n: number; reasonKo: string }
  | { kind: "vocabLeech"; n: number; reasonKo: string }
  | { kind: "vocabNew"; n: number; reasonKo: string }
  | { kind: "talk"; reasonKo: string };

export interface WeakArea {
  category: ErrorCategory;
  labelKo: string;
  count: number;
  group?: PatternGroup;
}

/** Error categories of the last 14 days, most frequent first (spelling and advisory site wording left out). */
export function weakAreas(state: LearnerState, now: number): WeakArea[] {
  const counts: Partial<Record<ErrorCategory, number>> = {};
  for (const a of state.attempts) {
    if (now - a.at > 14 * DAY || a.skipped) continue;
    for (const c of new Set(a.errorCategories)) if (c !== "spelling" && c !== "terminology") counts[c] = (counts[c] ?? 0) + 1;
  }
  return (Object.entries(counts) as [ErrorCategory, number][])
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => ({ category, count, labelKo: CATEGORY_KO[category] ?? category, group: GROUP_FOR[category] }));
}

export function recommendations(state: LearnerState, vocab: VocabEntry[], now: number): Recommendation[] {
  const out: Recommendation[] = [];
  const today = state.daily[localDayKey(now)];
  const answered = today?.answered ?? 0;
  const target = state.settings.dailyTarget;
  // 1) The pattern group that trains the most frequent mistake (at least 3 times in two weeks).
  const weak = weakAreas(state, now).filter((w) => w.group && w.count >= 3);
  for (const w of weak.slice(0, 2)) out.push({ kind: "pattern", group: w.group!, count: w.count, category: w.category, reasonKo: `최근 2주 ${w.labelKo} 실수 ${w.count}회` });
  // 2) Sentences toward the daily goal.
  if (answered < target) out.push({ kind: "lesson", n: target - answered, reasonKo: answered ? `오늘 ${answered}/${target}개 — ${target - answered}개 남음` : `하루 목표 ${target}문장` });
  // 3) Word book: frequently missed first, then due reviews, then today's new words.
  const v = state.vocab;
  if (v) {
    const leeches = Object.entries(v.cards).filter(([, c]) => isLeech(c)).length;
    if (leeches) out.push({ kind: "vocabLeech", n: leeches, reasonKo: `자주 틀리는 단어 ${leeches}개 — 다시 보면 오래 남습니다` });
    const due = dueCards(v, now).length;
    if (due) out.push({ kind: "vocabReview", n: due, reasonKo: `잊어버릴 때가 된 단어 ${due}개` });
  }
  const goal = v?.dailyNew ?? 50;
  const newToday = v?.days[localDayKey(now)]?.newCount ?? 0;
  if (newToday < goal) {
    const left = Math.min(goal - newToday, v ? newWordQueue(v, vocab).length : vocab.length);
    if (left > 0) out.push({ kind: "vocabNew", n: left, reasonKo: newToday ? `오늘 ${newToday}/${goal}개 — 일상 회화 단어부터` : `오늘의 새 단어 ${goal}개 — 일상 회화 단어부터` });
  }
  // 4) Free talk when it has been a while: using the sentences, not only writing them.
  const talkedRecently = Array.from({ length: 4 }, (_, k) => state.daily[localDayKey(now - k * DAY)]?.talk ?? 0).some((n) => n > 0);
  if (!talkedRecently && state.attempts.length >= 20) out.push({ kind: "talk", reasonKo: "며칠 동안 자유 대화를 안 했어요 — 배운 문장을 대화에서 써 보기" });
  return out;
}
