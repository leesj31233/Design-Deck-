"use client";
import * as React from "react";
import { ArrowRight, Layers } from "lucide-react";
import { PATTERNS, PATTERN_GROUP_KO, type PatternGroup, type SentencePattern } from "../content/patterns";
import { useApp } from "./store";
import { useNav } from "./app";
import { ListenText } from "./speech";
import { Button, Card, Eyebrow, Pressable, Sheet, Tag, cn } from "./kit";

const GROUPS = Object.keys(PATTERN_GROUP_KO) as PatternGroup[];

/** The group to open next time 학습 shows (set by a recommendation on Today). */
export const patternFocus: { group: PatternGroup | null } = { group: null };

/** Korean in English word order, the pattern's part highlighted. */
function OrderChunks({ order }: { order: string[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1" aria-label="영어 어순으로 본 뜻">
      {order.map((c, i) => {
        const m = c.match(/^(.*)\[([^\]]*)\](.*)$/);
        return (
          <li key={i} className="flex items-center gap-1.5">
            <span className="ef-ko rounded-[10px] border border-[var(--line)] bg-[var(--ef-chunk)] px-2.5 py-1 text-[13px]">
              {m ? (<>{m[1]}<b className="text-[var(--ef-accent-ink)]">{m[2]}</b>{m[3]}</>) : c}
            </span>
            {i < order.length - 1 ? <span className="text-[var(--muted)]/60" aria-hidden>›</span> : null}
          </li>
        );
      })}
    </ol>
  );
}

function PatternDetail({ p, onPractice, drillCount }: { p: SentencePattern; onPractice: () => void; drillCount: number }) {
  return (
    <div className="space-y-4">
      <div>
        <div className="ef-mono rounded-xl bg-[var(--background)] px-3 py-2 text-[14px]">{p.formula}</div>
        <p className="ef-ko mt-2 text-[14px] leading-6 text-[var(--ef-ink-2)]">{p.explainKo}</p>
      </div>
      <div>
        <Eyebrow>예문 · 짧은 것부터 긴 것까지</Eyebrow>
        <ol className="mt-2 space-y-3">
          {p.examples.map((x, i) => (
            <li key={i} className="rounded-2xl bg-[var(--background)] p-3">
              <ListenText text={x.en} label="예문" />
              <p className="ef-ko mt-0.5 text-[13px] text-[var(--ef-ink-2)]">{x.ko}</p>
              <div className="mt-2"><OrderChunks order={x.order} /></div>
              {x.note ? <p className="ef-ko mt-1.5 text-[12px] text-[var(--muted)]">{x.note}</p> : null}
            </li>
          ))}
        </ol>
      </div>
      {p.mistakes.length ? (
        <div>
          <Eyebrow>자주 하는 실수</Eyebrow>
          <ul className="mt-2 space-y-2">
            {p.mistakes.map((m, i) => (
              <li key={i} className="rounded-2xl border border-[var(--line)] p-3 text-[14px]">
                <div className="ef-en"><s className="text-[var(--ef-bad)]">{m.wrong}</s></div>
                <div className="ef-en font-medium text-[var(--ef-ok)]">→ {m.right}</div>
                <p className="ef-ko mt-1 text-[12px] text-[var(--ef-ink-2)]">{m.ko}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <Button variant="primary" size="lg" className="w-full" onClick={onPractice} disabled={!drillCount}>
        이 패턴으로 문장 만들기 {drillCount}개 <ArrowRight className="size-4" />
      </Button>
    </div>
  );
}

/** The 문장 패턴 section of 학습: pick a group, open a pattern, study its examples, then practise making sentences. */
export function PatternStudy() {
  const app = useApp();
  const nav = useNav();
  const [group, setGroup] = React.useState<PatternGroup>(() => {
    const g = patternFocus.group ?? "to";
    patternFocus.group = null;
    return g;
  });
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (group !== "to") ref.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [open, setOpen] = React.useState<SentencePattern | null>(null);
  const drills = React.useMemo(() => app.questions.filter((q) => q.pattern), [app.questions]);
  const inGroup = PATTERNS.filter((p) => p.group === group).sort((a, b) => a.rank - b.rank);
  const practise = (p: SentencePattern) => {
    const items = drills.filter((q) => q.pattern === p.id).sort((a, b) => a.difficulty - b.difficulty).map((q) => ({ kind: "new" as const, questionId: q.id, reasonKo: `패턴 연습 · ${p.title}` }));
    setOpen(null);
    nav.startSession({ id: `pt-${app.now()}`, title: `패턴 · ${p.title}`, kind: "lesson", items });
  };
  if (!PATTERNS.length) return null;
  return (
    <div ref={ref} className="scroll-mt-20">
    <Card className="min-w-0 overflow-hidden p-4 md:p-5" data-testid="pattern-study">
      <div className="flex items-center gap-2">
        <Layers className="size-4 text-[var(--ef-accent-ink)]" />
        <Eyebrow>문장 패턴 · 문장을 매끄럽게 만드는 뼈대</Eyebrow>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="패턴 묶음">
        {GROUPS.map((g) => {
          const n = PATTERNS.filter((p) => p.group === g).length;
          return (
            <Button key={g} role="tab" aria-selected={group === g} size="sm" variant={group === g ? "primary" : "secondary"} onClick={() => setGroup(g)} disabled={!n}>
              {PATTERN_GROUP_KO[g].title} <span className="ef-num opacity-60">{n}</span>
            </Button>
          );
        })}
      </div>
      <p className="ef-ko mt-2 text-[13px] text-[var(--muted)]">{PATTERN_GROUP_KO[group].blurb}</p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {inGroup.map((p) => {
          const n = drills.filter((q) => q.pattern === p.id).length;
          return (
            <Pressable key={p.id} onClick={() => setOpen(p)} className="block w-full min-w-0 text-left rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="ef-ko text-[14px] font-semibold">{p.title}</span>
                <Tag>{n}문제</Tag>
              </div>
              <div className="ef-mono mt-1 truncate text-[12px] text-[var(--muted)]">{p.formula}</div>
              <div className="ef-en mt-1 truncate text-[13px] text-[var(--ef-ink-2)]">{p.examples[0]?.en}</div>
            </Pressable>
          );
        })}
      </div>
      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={open?.title ?? ""} description={open ? PATTERN_GROUP_KO[open.group].title : undefined} wide>
        {open ? <PatternDetail p={open} drillCount={drills.filter((q) => q.pattern === open.id).length} onPractice={() => practise(open)} /> : null}
      </Sheet>
    </Card>
    </div>
  );
}
