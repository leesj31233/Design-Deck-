"use client";
import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ACTIVITY_LABEL_KO, ACTIVITY_UNIT_KO, activityByDay, dayVerdictKo, monthGrid, monthSummary, type ActivityKind } from "../core/calendar";
import { localDayKey } from "../core/mastery";
import { useApp } from "./store";
import { Card, Eyebrow, IconButton, NumberTicker, Tag, cn } from "./kit";

/** One colour per kind, like calendar categories. */
const KIND_COLOR: Record<ActivityKind, string> = {
  sentence: "#0a84ff",
  phrase: "#5e5ce6",
  review: "#ff9f0a",
  vocabNew: "#30b158",
  vocabReview: "#0fa3a3",
  talk: "#bf5af2",
  test: "#ff453a",
};
const KINDS: ActivityKind[] = ["sentence", "phrase", "review", "vocabNew", "vocabReview", "talk", "test"];
const WEEK_KO = ["월", "화", "수", "목", "금", "토", "일"];

function Line({ kind, n, compact }: { kind: ActivityKind; n: number; compact?: boolean }) {
  return (
    <div
      className={cn("ef-ko truncate rounded-[5px] px-1 font-medium leading-[1.45] text-white", compact ? "text-[9.5px] md:text-[11px]" : "px-2 py-1 text-[13px]")}
      style={{ background: KIND_COLOR[kind] }}
      title={`${ACTIVITY_LABEL_KO[kind]} ${n}${ACTIVITY_UNIT_KO[kind]}`}
    >
      {ACTIVITY_LABEL_KO[kind]} {n}
      {compact ? "" : ACTIVITY_UNIT_KO[kind]}
    </div>
  );
}

export function StudyCalendar() {
  const app = useApp();
  const now = app.now();
  const today = localDayKey(now);
  const [cursor, setCursor] = React.useState(() => {
    const d = new Date(now);
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [picked, setPicked] = React.useState<string>(today);
  const by = React.useMemo(() => activityByDay(app.state), [app.state]);
  const weeks = monthGrid(cursor.y, cursor.m);
  const summary = monthSummary(by, cursor.y, cursor.m);
  const goals = { sentences: app.state.settings.dailyTarget, words: app.state.vocab?.dailyNew ?? 50 };
  const sel = by[picked];
  const move = (k: number) => setCursor((c) => {
    const d = new Date(c.y, c.m + k, 1);
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  return (
    <Card className="p-4 md:p-5" data-testid="study-calendar">
      <div className="flex items-center justify-between gap-2">
        <div>
          <Eyebrow>학습 캘린더</Eyebrow>
          <h2 className="ef-num mt-1 text-[20px] font-semibold tracking-[-.02em]">{cursor.y}년 {cursor.m + 1}월</h2>
        </div>
        <div className="flex gap-1">
          <IconButton label="이전 달" variant="ghost" size="sm" onClick={() => move(-1)}><ChevronLeft className="size-4" /></IconButton>
          <IconButton label="다음 달" variant="ghost" size="sm" onClick={() => move(1)}><ChevronRight className="size-4" /></IconButton>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center text-[11px] text-[var(--muted)]">
        {WEEK_KO.map((w) => <div key={w} className="py-1">{w}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--line)]" role="grid" aria-label="날짜별 학습 기록">
        {weeks.flat().map((day, i) => {
          const d = day ? by[day] : undefined;
          const kinds = d ? KINDS.filter((k) => d.counts[k] > 0) : [];
          return (
            <button
              key={i}
              role="gridcell"
              disabled={!day}
              aria-selected={picked === day}
              aria-label={day ? `${day} ${kinds.map((k) => `${ACTIVITY_LABEL_KO[k]} ${d!.counts[k]}`).join(", ") || "기록 없음"}` : undefined}
              onClick={() => day && setPicked(day)}
              className={cn(
                "dd-focus flex min-h-[72px] flex-col gap-[2px] bg-[var(--surface-strong)] p-1 text-left align-top md:min-h-[96px] md:p-1.5",
                !day && "bg-[var(--background)]",
                picked === day && "ring-2 ring-inset ring-[var(--accent)]",
              )}
            >
              {day ? (
                <>
                  <span className={cn("ef-num text-[11px]", day === today ? "grid size-5 place-items-center rounded-full bg-[var(--accent)] font-semibold text-white" : "text-[var(--muted)]")}>
                    {Number(day.slice(8))}
                  </span>
                  {kinds.slice(0, 3).map((k) => <Line key={k} kind={k} n={d!.counts[k]} compact />)}
                  {kinds.length > 3 ? <span className="text-[9.5px] text-[var(--muted)]">+{kinds.length - 3}</span> : null}
                </>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--muted)]">
        {KINDS.map((k) => (
          <span key={k} className="flex items-center gap-1"><span className="size-2.5 rounded-[3px]" style={{ background: KIND_COLOR[k] }} />{ACTIVITY_LABEL_KO[k]}</span>
        ))}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-[var(--background)] p-3.5" data-testid="calendar-day">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] font-semibold">{picked === today ? "오늘" : picked.slice(5).replace("-", "월 ") + "일"}</span>
            {sel?.minutes ? <span className="ef-num text-[12px] text-[var(--muted)]">답한 시간 {sel.minutes}분</span> : null}
          </div>
          <div className="mt-2 space-y-1">
            {sel && sel.total ? KINDS.filter((k) => sel.counts[k] > 0).map((k) => <Line key={k} kind={k} n={sel.counts[k]} />) : null}
          </div>
          <p className="ef-ko mt-2 text-[13px] text-[var(--ef-ink-2)]">{dayVerdictKo(sel, goals)}</p>
        </div>
        <div className="rounded-2xl bg-[var(--background)] p-3.5">
          <div className="text-[13px] font-semibold">{cursor.m + 1}월 평가</div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            <div><div className="text-[11px] text-[var(--muted)]">공부한 날</div><div className="ef-num text-[20px] font-semibold"><NumberTicker value={summary.activeDays} /></div></div>
            <div><div className="text-[11px] text-[var(--muted)]">최장 연속</div><div className="ef-num text-[20px] font-semibold"><NumberTicker value={summary.bestStreak} />일</div></div>
            <div><div className="text-[11px] text-[var(--muted)]">평균 점수</div><div className="ef-num text-[20px] font-semibold">{summary.avgScore ?? "—"}</div></div>
          </div>
          <p className="ef-ko mt-2 text-[13px] text-[var(--ef-ink-2)]">{summary.verdictKo}</p>
          {summary.trend !== null ? <Tag tone={summary.trend > 2 ? "ok" : summary.trend < -2 ? "bad" : "neutral"} className="mt-2">{summary.trend > 0 ? "+" : ""}{summary.trend}점 (후반 vs 전반)</Tag> : null}
        </div>
      </div>
    </Card>
  );
}
