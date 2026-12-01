/**
 * Study calendar: what was practised each day, one line per kind (sentences, phrases, reviews, new words, word
 * reviews, free talk, level tests), plus a short evaluation of the day and of the month.
 */
import type { ErrorCategory, LearnerState } from "./types";
import { localDayKey } from "./mastery";

export type ActivityKind = "sentence" | "phrase" | "review" | "vocabNew" | "vocabReview" | "talk" | "test";

export const ACTIVITY_LABEL_KO: Record<ActivityKind, string> = {
  sentence: "문장",
  phrase: "구문·표현",
  review: "복습",
  vocabNew: "새 단어",
  vocabReview: "단어 복습",
  talk: "자유 대화",
  test: "레벨 테스트",
};
export const ACTIVITY_UNIT_KO: Record<ActivityKind, string> = { sentence: "개", phrase: "개", review: "개", vocabNew: "개", vocabReview: "개", talk: "줄", test: "회" };

export interface DayActivity {
  day: string;
  counts: Record<ActivityKind, number>;
  /** Minutes spent answering (sum of response times). */
  minutes: number;
  /** Average score of graded answers (0–100), or null. */
  avgScore: number | null;
  /** Word-book accuracy (0–100), or null. */
  vocabAccuracy: number | null;
  /** The error category seen most that day. */
  topError: ErrorCategory | null;
  total: number;
}

const ERROR_KO: Partial<Record<ErrorCategory, string>> = {
  "be-verb": "be동사", "verb-form": "동사 형태", tense: "시제", agreement: "수 일치", preposition: "전치사", article: "관사",
  "word-order": "어순", "word-choice": "단어 선택", "missing-content": "빠진 내용", "meaning-shift": "뜻 바뀜", terminology: "용어",
  spelling: "철자", "sentence-structure": "문장 구조", countability: "셀 수 있는 명사",
};
export const errorKo = (c: ErrorCategory | null) => (c ? ERROR_KO[c] ?? c : "");

/** Every day with any activity, keyed YYYY-MM-DD (local time). */
export function activityByDay(state: LearnerState): Record<string, DayActivity> {
  const out: Record<string, DayActivity> = {};
  const get = (day: string) =>
    (out[day] ??= { day, counts: { sentence: 0, phrase: 0, review: 0, vocabNew: 0, vocabReview: 0, talk: 0, test: 0 }, minutes: 0, avgScore: null, vocabAccuracy: null, topError: null, total: 0 });
  const scores: Record<string, number[]> = {};
  const errors: Record<string, Partial<Record<ErrorCategory, number>>> = {};
  for (const a of state.attempts) {
    if (a.context === "diagnostic" || a.skipped) continue;
    const day = localDayKey(a.at);
    const d = get(day);
    if (a.context === "review") d.counts.review++;
    else if (a.mode === "sentence") d.counts.sentence++;
    else d.counts.phrase++;
    d.minutes += a.responseMs / 60000;
    (scores[day] ??= []).push(a.overall);
    for (const c of a.errorCategories) (errors[day] ??= {})[c] = ((errors[day] ??= {})[c] ?? 0) + 1;
  }
  for (const [day, log] of Object.entries(state.daily)) if (log.talk) get(day).counts.talk += log.talk;
  for (const r of state.diagnostics) get(localDayKey(r.at)).counts.test++;
  for (const [day, v] of Object.entries(state.vocab?.days ?? {})) {
    const d = get(day);
    d.counts.vocabNew += v.newCount;
    d.counts.vocabReview += v.reviews;
    if (v.correct + v.wrong) d.vocabAccuracy = Math.round((v.correct / (v.correct + v.wrong)) * 100);
  }
  for (const d of Object.values(out)) {
    const s = scores[d.day];
    if (s?.length) d.avgScore = Math.round(s.reduce((a, b) => a + b, 0) / s.length);
    const e = errors[d.day];
    if (e) d.topError = (Object.entries(e).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0]?.[0] as ErrorCategory) ?? null;
    d.minutes = Math.round(d.minutes);
    d.total = Object.values(d.counts).reduce((a, b) => a + b, 0);
  }
  return out;
}

/** The weeks (Mon–Sun) of a month as day keys; null for days outside the month. */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const days = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [...new Array(lead).fill(null)];
  for (let d = 1; d <= days; d++) cells.push(localDayKey(new Date(year, month, d).getTime()));
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** One-line evaluation of a day, in Korean. */
export function dayVerdictKo(d: DayActivity | undefined, goals: { sentences: number; words: number }): string {
  if (!d || !d.total) return "학습 기록이 없습니다.";
  const parts: string[] = [];
  const answered = d.counts.sentence + d.counts.phrase + d.counts.review;
  if (answered) parts.push(answered >= goals.sentences ? `문장 목표 ${goals.sentences}개 달성` : `문장 ${answered}/${goals.sentences}개`);
  if (d.counts.vocabNew) parts.push(d.counts.vocabNew >= goals.words ? `단어 목표 ${goals.words}개 달성` : `새 단어 ${d.counts.vocabNew}/${goals.words}개`);
  if (d.avgScore !== null) parts.push(`평균 ${d.avgScore}점${d.avgScore >= 85 ? " (안정적)" : d.avgScore >= 70 ? " (조금만 더)" : " (복습 필요)"}`);
  if (d.vocabAccuracy !== null) parts.push(`단어 정답률 ${d.vocabAccuracy}%`);
  if (d.topError) parts.push(`가장 많이 틀린 것: ${errorKo(d.topError)}`);
  return parts.join(" · ");
}

export interface MonthSummary {
  activeDays: number;
  bestStreak: number;
  totals: Record<ActivityKind, number>;
  avgScore: number | null;
  /** Average score change, second half of the month vs. first half (points), or null. */
  trend: number | null;
  topError: ErrorCategory | null;
  verdictKo: string;
}

export function monthSummary(by: Record<string, DayActivity>, year: number, month: number): MonthSummary {
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  const days = Object.values(by).filter((d) => d.day.startsWith(prefix) && d.total > 0).sort((a, b) => (a.day < b.day ? -1 : 1));
  const totals = { sentence: 0, phrase: 0, review: 0, vocabNew: 0, vocabReview: 0, talk: 0, test: 0 } as Record<ActivityKind, number>;
  const errs: Partial<Record<ErrorCategory, number>> = {};
  for (const d of days) {
    for (const k of Object.keys(totals) as ActivityKind[]) totals[k] += d.counts[k];
    if (d.topError) errs[d.topError] = (errs[d.topError] ?? 0) + 1;
  }
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const d of days) {
    const t = new Date(`${d.day}T00:00:00`).getTime();
    run = prev !== null && Math.round((t - prev) / 86_400_000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  const scored = days.filter((d) => d.avgScore !== null);
  const avg = (xs: typeof scored) => (xs.length ? Math.round(xs.reduce((a, d) => a + (d.avgScore ?? 0), 0) / xs.length) : null);
  const half = Math.floor(scored.length / 2);
  const trend = scored.length >= 4 ? (avg(scored.slice(half)) ?? 0) - (avg(scored.slice(0, half)) ?? 0) : null;
  const topError = (Object.entries(errs).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0]?.[0] as ErrorCategory) ?? null;
  const sentences = totals.sentence + totals.phrase + totals.review;
  const verdictKo = !days.length
    ? "이번 달 학습 기록이 아직 없습니다."
    : [
        `${days.length}일 공부 · 문장 ${sentences}개 · 새 단어 ${totals.vocabNew}개`,
        trend !== null ? (trend > 2 ? `후반에 평균 점수가 ${trend}점 올랐습니다` : trend < -2 ? `후반에 평균 점수가 ${-trend}점 내려갔습니다 — 쉬운 단계 복습을 늘려 보세요` : "점수가 꾸준합니다") : "",
        topError ? `가장 자주 틀린 것은 ${errorKo(topError)}입니다` : "",
      ]
        .filter(Boolean)
        .join(". ") + ".";
  return { activeDays: days.length, bestStreak: best, totals, avgScore: avg(scored), trend, topError, verdictKo };
}
