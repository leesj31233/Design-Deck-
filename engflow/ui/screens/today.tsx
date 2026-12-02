"use client";
import * as React from "react";
import { RecommendCard } from "../recommend";
import { ArrowRight, BarChart3, BookA, BookOpen, Check, ChevronRight, ClipboardCheck, Flame, Layers, NotebookPen, PenLine, RotateCcw, Sparkles } from "lucide-react";
import { dueCards as vocabDue } from "../../core/vocab";
import { buildSession, dueItems, weakSkills } from "../../core/session";
import { levelEstimate, streakDays, weekSeries } from "../../core/store";
import { localDayKey } from "../../core/mastery";
import { SKILLS, SKILL_BY_ID, skillName } from "../../content";
import { useApp } from "../store";
import { useNav } from "../app";
import { Button, Card, Eyebrow, MasteryTrack, NumberTicker, Pressable, ProgressRing, Spotlight, StatusChip, cn, dateKo, relTimeKo } from "../kit";
import { WeekBars } from "../charts";
import { CATEGORY_LABEL } from "../practice/session";
import { ExpressionCollection } from "../expressions";
import { RoleplayShortcut } from "../roleplay";
import { LadderCard, MeetingCard, SpeedCard } from "../ladder";
import { TalkCard } from "../freetalk";
import { situationOf } from "../../core/situations";
import { SITUATIONS } from "../../core/types";
import { SITUATION_INFO } from "../../content";

export function useStartLesson() {
  const app = useApp();
  const nav = useNav();
  return (opts: Partial<Parameters<typeof buildSession>[2]> & { title?: string } = {}) => {
    const plan = buildSession(app.state, app.questions, { size: 10, mode: "mixed", now: app.now(), ...opts });
    nav.startSession({ id: `s-${app.now()}`, title: opts.title ?? (opts.reviewOnly ? "복습" : "오늘의 학습"), kind: opts.reviewOnly ? "review" : "lesson", items: plan.items, note: plan.noteKo });
  };
}

export function TodayScreen() {
  const app = useApp();
  const nav = useNav();
  const start = useStartLesson();
  const now = app.now();
  const s = app.state;
  const today = s.daily[localDayKey(now)];
  const answered = today?.answered ?? 0;
  const target = s.settings.dailyTarget;
  const due = dueItems(s, now);
  const nextDue = Object.values(s.items).filter((i) => !i.suspended && i.due > now).sort((a, b) => a.due - b.due)[0];
  const lvl = levelEstimate(s);
  const streak = streakDays(s, now);
  const week = weekSeries(s, now);
  const weekTotal = week.reduce((a, d) => a + d.answered, 0);
  const weak = weakSkills(s, now);
  const weakest = weak[0];
  const started = new Set(Object.keys(s.skills));
  const nextNew = SKILLS.filter((k) => !started.has(k.id)).sort((a, b) => a.order - b.order)[0];
  const suggestion = weakest ? SKILL_BY_ID[weakest.skill] : nextNew;
  const suggestionCategory = suggestion ? app.questions.find((q) => q.skills[0] === suggestion.id && !q.variation)?.category : undefined;

  const vocab = s.vocab;
  const vToday = vocab?.days[localDayKey(now)]?.newCount ?? 0;
  const vGoal = vocab?.dailyNew ?? 50;
  const vDue = vocab ? vocabDue(vocab, now).length : 0;
  const missions: Mission[] = [
    { key: "word", label: "새 단어", done: vToday, goal: vGoal, unit: "개", icon: BookA, onClick: () => nav.go("vocab") },
    { key: "sent", label: "문장 작문", done: answered, goal: target, unit: "문장", icon: PenLine, onClick: () => start() },
    { key: "review", label: "복습", done: 0, goal: due.length + vDue, unit: "개", icon: RotateCcw, onClick: () => (due.length ? start({ reviewOnly: true, size: Math.min(15, due.length), title: "복습" }) : nav.go("vocab")), pending: true },
  ];
  const doneCount = missions.filter((m) => (m.pending ? m.goal === 0 : m.done >= m.goal)).length;

  return (
    <div className="space-y-5">
      <header className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-[var(--muted)]">{dateKo(now)}</div>
          <h1 className="mt-0.5 text-[26px] font-bold tracking-[-.04em] md:text-[32px]">{doneCount === missions.length ? "오늘 미션 완료! 🎉" : "오늘도 한 걸음씩"}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className={cn("inline-flex h-9 items-center gap-1 rounded-full px-3 text-[14px] font-bold", streak ? "bg-[var(--ef-act-review-soft)] text-[var(--ef-act-review)]" : "bg-[var(--ef-track)] text-[var(--muted)]")} aria-label={`연속 학습 ${streak}일`}>
            <Flame className="size-4" /> <NumberTicker value={streak} className="ef-num" />
          </span>
        </div>
      </header>

      {!s.profile.onboarded ? (
        <Card className="overflow-hidden p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--ef-accent-ink)]">
                <Sparkles className="size-4" /> 시작하기
              </div>
              <p className="ef-ko mt-1.5 text-[15px]">
                15–20분 레벨 테스트로 시작 수준을 정하거나, B1으로 가정하고 바로 시작할 수 있습니다. 과거 실수 7개는 이미 <b>내 실수</b>와 복습 목록에 들어 있습니다(가져온 기록 — 숙련도로 계산하지 않음).
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button variant="primary" onClick={() => nav.go("test")} className="h-11 gap-1.5 text-[14px] font-semibold">
                <ClipboardCheck className="size-4" /> 레벨 테스트
              </Button>
              <Button variant="secondary" onClick={() => app.updateProfile({ onboarded: true })} className="h-11 text-[14px]">
                B1로 시작
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      <section className="ef-hero p-5 md:p-6" data-testid="today-missions">
        <div className="relative z-[1]">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold text-white/80">오늘의 미션</div>
              <div className="mt-0.5 text-[22px] font-bold tracking-[-.03em]">{doneCount} / {missions.length} 완료</div>
            </div>
            <div className="ef-num grid size-14 place-items-center rounded-2xl bg-white/15 text-[13px] font-bold">
              {Math.round(((answered / Math.max(1, target)) * 50 + Math.min(1, vToday / Math.max(1, vGoal)) * 50))}%
            </div>
          </div>
          <ul className="mt-4 space-y-2 lg:grid lg:grid-cols-3 lg:gap-2 lg:space-y-0">
            {missions.map((m) => {
              const Icon = m.icon;
              const pct = m.pending ? (m.goal ? 0 : 100) : Math.min(100, (m.done / Math.max(1, m.goal)) * 100);
              const complete = pct >= 100;
              return (
                <li key={m.key}>
                  <button type="button" onClick={m.onClick} className="dd-focus flex w-full items-center gap-3 rounded-2xl bg-white/12 px-3 py-2.5 text-left transition hover:bg-white/20 active:scale-[.99]">
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", complete ? "bg-white text-[var(--ef-brand)]" : "bg-white/20")}>
                      {complete ? <Check className="size-5" /> : <Icon className="size-[18px]" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-[15px] font-semibold">{m.label}</span>
                        <span className="ef-num text-[13px] text-white/85">{m.pending ? (m.goal ? `${m.goal}${m.unit} 대기` : "없음") : `${m.done} / ${m.goal}${m.unit}`}</span>
                      </span>
                      <span className="ef-hero-track mt-1.5 block h-1.5 overflow-hidden rounded-full">
                        <span className="ef-hero-fill block h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%` }} />
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-white/70" />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => nav.go("vocab")} className="dd-focus h-[52px] rounded-2xl bg-white text-[15px] font-bold text-[var(--ef-brand-ink)] shadow-sm transition active:scale-[.98]">
              단어 학습
            </button>
            <button type="button" onClick={() => start()} className="dd-focus inline-flex h-[52px] items-center justify-center gap-1.5 rounded-2xl bg-white/20 text-[15px] font-bold text-white transition hover:bg-white/25 active:scale-[.98]">
              {answered ? "이어서 학습하기" : "학습 시작하기"} <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </section>

      {s.profile.onboarded ? <RecommendCard onLesson={() => start()} /> : null}

      <section>
        <h2 className="ef-section mb-2.5">바로 시작</h2>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {QUICK.map((q) => {
            const Icon = q.icon;
            return (
              <Pressable key={q.key} onClick={() => (q.key === "pattern" ? nav.go("learn") : q.key === "word" ? nav.go("vocab") : q.key === "review" ? nav.go("review") : q.key === "note" ? nav.go("mistakes") : q.key === "test" ? nav.go("test") : nav.go("progress"))} className="ef-card flex flex-col items-center gap-2 rounded-[20px] bg-[var(--surface-strong)] px-2 py-3.5">
                <span className="ef-icon-tile size-11" style={{ background: `var(--ef-act-${q.color}-soft)`, color: `var(--ef-act-${q.color})` }}><Icon className="size-[22px]" /></span>
                <span className="text-[13px] font-semibold">{q.label}</span>
              </Pressable>
            );
          })}
        </div>
      </section>

      <Card className="hidden p-4 sm:block">
        <div className="flex items-baseline justify-between">
          <h2 className="ef-section">이번 주</h2>
          <span className="ef-num text-[13px] text-[var(--muted)]"><NumberTicker value={weekTotal} />문장 · 복습 {due.length}개 대기{nextDue && !due.length ? ` · 다음 ${relTimeKo(nextDue.due, now)}` : ""}</span>
        </div>
        <div className="mt-2">
          <WeekBars data={week} target={target} />
        </div>
      </Card>

      <h2 className="ef-section !mb-[-6px] pt-1">문법 · 표현 연습</h2>
      <div className="grid gap-3 lg:grid-cols-2">
        {suggestion ? (
          <Card className="p-5">
            <Eyebrow>추천 학습</Eyebrow>
            <div className="mt-1.5 text-[17px] font-semibold">{suggestion.nameKo}</div>
            <div className="ef-mono mt-1 text-[13px] text-[var(--ef-accent-ink)]">{suggestion.formula}</div>
            {weakest && weakest.skill === suggestion.id ? (
              <div className="mt-3">
                <MasteryTrack status={weakest.status} mastery={weakest.mastery} />
              </div>
            ) : null}
            <p className="ef-ko mt-2 text-[13px] text-[var(--muted)]">
              {weakest ? "가장 약한 문법을 먼저 연습합니다." : "커리큘럼의 다음 문법입니다."}
              {suggestionCategory ? ` · ${CATEGORY_LABEL[suggestionCategory]} 상황` : ""}
            </p>
            <div className="mt-4 flex gap-2">
              <Button variant="primary" onClick={() => nav.practiceSkill(suggestion.id)} className="h-11 gap-1.5 text-[14px] font-semibold">
                이 문법 연습 <ArrowRight className="size-4" />
              </Button>
              <Button variant="secondary" onClick={() => nav.openGuide(suggestion.id)} className="h-11 gap-1.5 text-[14px]">
                <BookOpen className="size-4" /> 설명 보기
              </Button>
            </div>
          </Card>
        ) : null}
        <Card className={cn("p-5", weakest && suggestion && weakest.skill === suggestion.id && "hidden lg:block")}>
          <div className="flex items-center justify-between">
            <Eyebrow>가장 약한 문법</Eyebrow>
            {weakest ? <StatusChip status={weakest.status} /> : null}
          </div>
          {weakest ? (
            <>
              <div className="mt-1.5 text-[17px] font-semibold">{skillName(weakest.skill)}</div>
              <div className="mt-3">
                <MasteryTrack status={weakest.status} mastery={weakest.mastery} />
              </div>
              <p className="ef-ko mt-3 text-[13px] text-[var(--muted)]">
                {weakest.neglected ? "7일 넘게 연습하지 않았습니다. 다음 세션에 자동으로 포함됩니다." : weakest.lastAt ? `마지막 연습 ${relTimeKo(weakest.lastAt, now)}` : "가져온 과거 오류에서 확인된 약점입니다."}
                {weak.length > 1 ? ` · 약점 문법 ${weak.length}개` : ""}
              </p>
            </>
          ) : (
            <p className="ef-ko mt-2 text-[14px] text-[var(--muted)]">아직 약점으로 분류된 문법이 없습니다.</p>
          )}
        </Card>
      </div>

      <h2 className="ef-section !mb-[-6px] pt-1">말하기 · 대화</h2>
      <MeetingCard />
      <RoleplayShortcut />
      <LadderCard situation="all" compact />
      <SpeedCard />
      <TalkCard compact />
      <SceneShortcuts />
      <ExpressionCollection limit={4} />
    </div>
  );
}

interface Mission { key: string; label: string; done: number; goal: number; unit: string; icon: React.ElementType; onClick: () => void; pending?: boolean }

const QUICK = [
  { key: "word", label: "단어", icon: BookA, color: "word" },
  { key: "pattern", label: "문장 패턴", icon: Layers, color: "pattern" },
  { key: "review", label: "복습", icon: RotateCcw, color: "review" },
  { key: "note", label: "표현 노트", icon: NotebookPen, color: "sent" },
  { key: "test", label: "레벨 테스트", icon: ClipboardCheck, color: "test" },
  { key: "progress", label: "진도", icon: BarChart3, color: "talk" },
] as const;

function ScoreRingTarget({ answered, target }: { answered: number; target: number }) {
  return <ProgressRing value={(answered / Math.max(1, target)) * 100} label="달성" />;
}

/** One tap into a scene at the learner's saved difficulty for it. */
function SceneShortcuts() {
  const app = useApp();
  const start = useStartLesson();
  const bank = app.questions.filter((q) => !q.variation);
  return (
    <Card className="p-5">
      <Eyebrow>상황별로 말해 보기</Eyebrow>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SITUATIONS.map((sc) => {
          const d = app.state.settings.difficulty?.[sc];
          const n = bank.filter((q) => situationOf(q) === sc).length;
          return (
            <Pressable
              key={sc}
              onClick={() => start({ size: 6, situation: sc, difficulty: d, title: `${SITUATION_INFO[sc].ko}${d ? ` · 난이도 ${d}` : ""}` })}
              disabled={!n}
              className="rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-2.5 hover:bg-black/[.03] disabled:opacity-40 dark:hover:bg-white/[.05]"
            >
              <div className="text-[14px] font-semibold">{SITUATION_INFO[sc].ko}</div>
              <div className="ef-num mt-0.5 text-[11px] text-[var(--muted)]">{d ? `난이도 ${d}` : "난이도 자동"} · {n}문항</div>
            </Pressable>
          );
        })}
      </div>
    </Card>
  );
}
