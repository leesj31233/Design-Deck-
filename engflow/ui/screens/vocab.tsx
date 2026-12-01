"use client";
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, BookOpen, Check, Flame, Lightbulb, RotateCcw, Search, Target, X } from "lucide-react";
import { VOCAB, VOCAB_BY_ID, SET_LABEL_KO, type VocabEntry } from "../../content/vocab";
import {
  blankOrder, buildVocabSession, checkRecall, clozeSentence, createVocabState, isLeech, recordVocab, splitOrder, vocabStats,
  type RecallVerdict, type VocabStep,
} from "../../core/vocab";
import { useApp } from "../store";
import { SpeakButton, speak } from "../speech";
import {
  Button, Card, EmptyState, Eyebrow, IconButton, NumberTicker, Pressable, Progress, ProgressRing, RevealGroup, RevealItem, Tag, cn, useReduced,
} from "../kit";

const SETS = ["all", "bigvoca", "emotion", "daily", "expression", "phrasal", "business", "engineering", "science", "math"] as const;

/* ───────────── Pieces ───────────── */

/** The example's Korean in English word order, the target's meaning highlighted or blanked. */
function OrderLine({ entry, blank }: { entry: VocabEntry; blank?: boolean }) {
  const parts = blank ? blankOrder(entry).map((c) => [{ text: c, target: c.includes("(  )") }]) : splitOrder(entry);
  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1.5" aria-label="영어 어순으로 본 뜻">
      {parts.map((chunk, i) => (
        <li key={i} className="flex items-center gap-1.5">
          <span className="ef-ko rounded-[10px] border border-[var(--line)] bg-[var(--ef-chunk)] px-2.5 py-1 text-[14px]">
            {chunk.map((p, k) => (
              <span key={k} className={p.target ? "font-semibold text-[var(--ef-accent-ink)]" : undefined}>{p.text}</span>
            ))}
          </span>
          {i < parts.length - 1 ? <span className="text-[var(--muted)]/60" aria-hidden>›</span> : null}
        </li>
      ))}
    </ol>
  );
}

/** The example with the target word emphasised. */
function Example({ entry }: { entry: VocabEntry }) {
  const form = entry.f ?? entry.w;
  const i = entry.ex.toLowerCase().indexOf(form.toLowerCase());
  return (
    <p className="ef-en text-[17px] leading-7">
      {i < 0 ? entry.ex : (
        <>
          {entry.ex.slice(0, i)}
          <b className="text-[var(--ef-accent-ink)]">{entry.ex.slice(i, i + form.length)}</b>
          {entry.ex.slice(i + form.length)}
        </>
      )}
    </p>
  );
}

function WordHead({ entry }: { entry: VocabEntry }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="ef-en text-[30px] font-semibold tracking-[-.02em]">{entry.w}</span>
          <span className="text-[13px] text-[var(--muted)]">{entry.pos}</span>
        </div>
        <div className="ef-ko mt-1 text-[18px] font-medium">{entry.ko}</div>
      </div>
      <SpeakButton text={entry.w} label="단어 읽어 주기" />
    </div>
  );
}

function ExampleBlock({ entry, blank }: { entry: VocabEntry; blank?: boolean }) {
  return (
    <div className="space-y-2.5 rounded-2xl bg-[var(--background)] p-3.5">
      <div className="flex items-start justify-between gap-2">
        {blank ? <p className="ef-en text-[17px] leading-7">{clozeSentence(entry)}</p> : <Example entry={entry} />}
        {blank ? null : <SpeakButton text={entry.ex} label="예문 읽어 주기" />}
      </div>
      <p className="ef-ko text-[14px] text-[var(--ef-ink-2)]">{entry.exKo}</p>
      <div>
        <div className="mb-1 text-[11px] font-semibold text-[var(--muted)]">영어 어순으로 보면</div>
        <OrderLine entry={entry} blank={blank} />
      </div>
      {entry.note && !blank ? <p className="ef-ko text-[12px] text-[var(--muted)]">💡 {entry.note}</p> : null}
    </div>
  );
}

/* ───────────── Session ───────────── */

interface Answered {
  id: string;
  kind: VocabStep["kind"];
  verdict: RecallVerdict | "seen";
}

function VocabSession({ steps: initial, title, onDone }: { steps: VocabStep[]; title: string; onDone: () => void }) {
  const app = useApp();
  const reduced = useReduced();
  const [steps, setSteps] = React.useState(initial);
  const [i, setI] = React.useState(0);
  const [typed, setTyped] = React.useState("");
  const [picked, setPicked] = React.useState<number | null>(null);
  const [verdict, setVerdict] = React.useState<RecallVerdict | null>(null);
  const [hint, setHint] = React.useState(false);
  const [log, setLog] = React.useState<Answered[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const step = steps[i];
  const entry = step ? VOCAB_BY_ID[step.id] : undefined;
  const done = !step;

  // A step whose word is no longer in the book (data updated) is skipped.
  React.useEffect(() => {
    if (step && !entry) setI((k) => k + 1);
  }, [step, entry]);

  React.useEffect(() => {
    setTyped("");
    setPicked(null);
    setVerdict(null);
    setHint(false);
    if (step?.kind === "recall" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) setTimeout(() => inputRef.current?.focus(), 60);
    if (step?.kind === "learn" && entry && app.state.settings.autoSpeak) speak(entry.w);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  const record = (v: RecallVerdict | "seen") => {
    if (!step) return;
    const firstTry = step.kind !== "recall" || !step.retry;
    app.updateVocab((s) => recordVocab(s, step.id, step.kind, v, app.now(), firstTry));
    setLog((l) => [...l, { id: step.id, kind: step.kind, verdict: v }]);
  };

  const next = () => setI((k) => k + 1);

  const submitRecall = () => {
    if (!entry || verdict) return;
    const v = checkRecall(entry, typed);
    const shown: RecallVerdict = hint && v === "correct" ? "close" : v;
    setVerdict(shown);
    record(shown);
    if (shown === "wrong" && (step.kind !== "recall" || (step.retry ?? 0) < 2)) {
      // Re-ask a few cards later until it is recalled once (successive relearning).
      setSteps((s) => {
        const at = Math.min(s.length, i + 4);
        return [...s.slice(0, at), { kind: "recall", id: step.id, retry: (step.kind === "recall" ? step.retry ?? 0 : 0) + 1 }, ...s.slice(at)];
      });
    }
    speak(entry.f ?? entry.w);
  };

  const choose = (k: number) => {
    if (!step || step.kind !== "meaning" || picked !== null) return;
    setPicked(k);
    record(k === step.answer ? "correct" : "wrong");
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!step || e.isComposing) return;
      if (step.kind === "meaning" && picked === null && /^Digit[1-4]$/.test(e.code)) choose(Number(e.code.slice(5)) - 1);
      else if (e.key === "Enter" && !(e.target instanceof HTMLInputElement)) {
        if (step.kind === "learn") {
          record("seen");
          next();
        } else if (step.kind === "meaning" && picked !== null) next();
        else if (step.kind === "recall" && verdict) next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (done) {
    const tests = log.filter((a) => a.kind !== "learn");
    const right = tests.filter((a) => a.verdict !== "wrong").length;
    const missed = [...new Set(log.filter((a) => a.verdict === "wrong").map((a) => a.id))];
    const learned = new Set(log.filter((a) => a.kind === "learn").map((a) => a.id)).size;
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <Card className="p-5 text-center">
          <Eyebrow>{title}</Eyebrow>
          <h2 className="mt-2 text-[24px] font-semibold tracking-[-.03em]">세션 완료</h2>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-[var(--background)] p-3"><div className="text-[11px] text-[var(--muted)]">새 단어</div><div className="ef-num text-[22px] font-semibold"><NumberTicker value={learned} /></div></div>
            <div className="rounded-xl bg-[var(--background)] p-3"><div className="text-[11px] text-[var(--muted)]">정답률</div><div className="ef-num text-[22px] font-semibold"><NumberTicker value={tests.length ? Math.round((right / tests.length) * 100) : 0} />%</div></div>
            <div className="rounded-xl bg-[var(--background)] p-3"><div className="text-[11px] text-[var(--muted)]">틀린 단어</div><div className="ef-num text-[22px] font-semibold"><NumberTicker value={missed.length} /></div></div>
          </div>
        </Card>
        {missed.length ? (
          <Card className="p-4">
            <Eyebrow>이번에 틀린 단어 · 다음 복습에 먼저 나옵니다</Eyebrow>
            <RevealGroup as="ul" className="mt-2 divide-y divide-[var(--line)]">
              {missed.map((id) => (
                <RevealItem as="li" key={id} className="flex items-baseline justify-between gap-3 py-2">
                  <span className="ef-en font-semibold">{VOCAB_BY_ID[id]?.w}</span>
                  <span className="ef-ko text-right text-[13px] text-[var(--ef-ink-2)]">{VOCAB_BY_ID[id]?.ko}</span>
                </RevealItem>
              ))}
            </RevealGroup>
          </Card>
        ) : null}
        <Button variant="primary" size="lg" className="w-full" onClick={onDone}>단어장으로</Button>
      </div>
    );
  }

  if (!entry) return null;

  const progress = (i / steps.length) * 100;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-3">
        <IconButton label="세션 종료" variant="ghost" onClick={onDone} className="-ml-2 text-[var(--muted)]"><X className="size-5" /></IconButton>
        <div className="min-w-0 flex-1">
          <div className="flex justify-between text-[12px]">
            <span className="font-semibold">{title}</span>
            <span className="ef-num text-[var(--muted)]" data-testid="vocab-progress">{i + 1} / {steps.length}</span>
          </div>
          <Progress value={progress} className="mt-1.5" />
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={`${i}-${step.kind}-${step.id}`} className="mt-5" initial={reduced ? { opacity: 0 } : { opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={reduced ? { opacity: 0 } : { opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
          {step.kind === "learn" ? (
            <Card className="space-y-4 p-5">
              <div className="flex items-center gap-2"><Tag tone="accent">새 단어</Tag><Tag>{SET_LABEL_KO[entry.set]}</Tag></div>
              <WordHead entry={entry} />
              <ExampleBlock entry={entry} />
              <Button variant="primary" size="lg" className="w-full" onClick={() => { record("seen"); next(); }}>
                외웠어요 <ArrowRight className="size-4" />
              </Button>
            </Card>
          ) : step.kind === "meaning" ? (
            <Card className="space-y-4 p-5">
              <div className="flex items-center gap-2"><Tag tone="violet">뜻 맞히기</Tag>{step.review ? <Tag tone="warn">복습</Tag> : null}</div>
              <div className="flex items-start justify-between gap-2">
                <Example entry={entry} />
                <SpeakButton text={entry.ex} label="예문 읽어 주기" />
              </div>
              <p className="ef-ko text-[14px] text-[var(--muted)]">굵은 단어 <b className="ef-en text-[var(--foreground)]">{entry.f ?? entry.w}</b>의 뜻은?</p>
              <div className="grid gap-2" role="radiogroup" aria-label="뜻 보기">
                {step.options.map((o, k) => {
                  const state = picked === null ? "idle" : k === step.answer ? "right" : k === picked ? "wrong" : "idle";
                  return (
                    <Pressable
                      key={o + k}
                      role="radio"
                      aria-checked={picked === k}
                      onClick={() => choose(k)}
                      className={cn(
                        "flex min-h-12 items-center gap-3 rounded-2xl border px-4 py-3",
                        state === "right" ? "border-[var(--ef-ok-fill)] bg-[var(--ef-ok-soft)]" : state === "wrong" ? "border-[var(--ef-bad-fill)] bg-[var(--ef-bad-soft)]" : "border-[var(--line)] bg-[var(--surface-strong)]",
                      )}
                    >
                      <span className="ef-num grid size-6 shrink-0 place-items-center rounded-full bg-[var(--ef-track)] text-[12px]">{k + 1}</span>
                      <span className="ef-ko text-[15px]">{o}</span>
                    </Pressable>
                  );
                })}
              </div>
              {picked !== null ? (
                <>
                  <ExampleBlock entry={entry} />
                  <Button variant="primary" size="lg" className="w-full" onClick={next}>다음 <ArrowRight className="size-4" /></Button>
                </>
              ) : null}
            </Card>
          ) : (
            <Card className="space-y-4 p-5">
              <div className="flex items-center gap-2">
                <Tag tone="accent">단어 쓰기</Tag>
                {step.review ? <Tag tone="warn">복습</Tag> : null}
                {step.retry ? <Tag tone="bad">다시 · {step.retry}</Tag> : null}
                {isLeech(app.state.vocab?.cards[entry.id]) ? <Tag tone="bad">자주 틀림</Tag> : null}
              </div>
              <div>
                <p className="ef-ko text-[18px] font-semibold leading-snug">{entry.exKo}</p>
                <div className="mt-2.5"><OrderLine entry={entry} blank={!verdict} /></div>
              </div>
              <p className="ef-en text-[16px] text-[var(--ef-ink-2)]">{clozeSentence(entry)}</p>
              {hint && !verdict ? <p className="ef-ko text-[13px] text-[var(--muted)]">힌트: <b className="ef-en text-[var(--foreground)]">{(entry.f ?? entry.w)[0]}</b>로 시작 · {(entry.f ?? entry.w).length}글자 · 뜻 {entry.ko}</p> : null}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (verdict) next();
                  else submitRecall();
                }}
                className="flex gap-2"
              >
                <input
                  ref={inputRef}
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  readOnly={!!verdict}
                  aria-label="영어 단어"
                  id="vocab-answer"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  lang="en"
                  placeholder="( )에 들어갈 영어 단어"
                  className={cn(
                    "dd-focus ef-en h-12 min-w-0 flex-1 rounded-xl border bg-[var(--surface-strong)] px-4 text-[17px]",
                    verdict === "correct" ? "border-[var(--ef-ok-fill)]" : verdict === "close" ? "border-[var(--ef-warn-fill)]" : verdict === "wrong" ? "border-[var(--ef-bad-fill)]" : "border-[var(--line)]",
                  )}
                />
                <Button type="submit" variant="primary" size="lg" disabled={!verdict && !typed.trim()}>{verdict ? "다음" : "확인"}</Button>
              </form>
              {!verdict ? (
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setHint(true)} disabled={hint}><Lightbulb className="size-3.5" /> 힌트</Button>
                  <Button variant="ghost" size="sm" onClick={() => { setTyped(""); setVerdict("wrong"); record("wrong"); setSteps((s) => { const at = Math.min(s.length, i + 4); return [...s.slice(0, at), { kind: "recall", id: step.id, retry: (step.retry ?? 0) + 1 }, ...s.slice(at)]; }); }}>모르겠어요</Button>
                </div>
              ) : (
                <div className="space-y-3" data-testid="vocab-verdict">
                  <p className={cn("ef-ko text-[15px] font-semibold", verdict === "correct" ? "text-[var(--ef-ok)]" : verdict === "close" ? "text-[var(--ef-warn)]" : "text-[var(--ef-bad)]")}>
                    {verdict === "correct" ? "정답!" : verdict === "close" ? `거의 맞았어요 · 철자: ${entry.f ?? entry.w}` : `정답은 ${entry.f ?? entry.w} · 조금 뒤에 다시 나옵니다`}
                  </p>
                  <WordHead entry={entry} />
                  <ExampleBlock entry={entry} />
                </div>
              )}
            </Card>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ───────────── Home ───────────── */

function WordList({ query }: { query: string }) {
  const q = query.trim().toLowerCase();
  const app = useApp();
  const list = React.useMemo(() => (q ? VOCAB.filter((e) => e.w.toLowerCase().includes(q) || e.ko.includes(q)).slice(0, 60) : []), [q]);
  const [open, setOpen] = React.useState<string | null>(null);
  if (!q) return null;
  if (!list.length) return <EmptyState title="찾는 단어가 없습니다" description="철자나 한국어 뜻으로 다시 찾아보세요." />;
  return (
    <ul className="divide-y divide-[var(--line)]" aria-label="검색 결과">
      {list.map((e) => {
        const c = app.state.vocab?.cards[e.id];
        return (
          <li key={e.id}>
            <button className="dd-focus flex w-full items-baseline justify-between gap-3 px-1 py-2.5 text-left" onClick={() => setOpen(open === e.id ? null : e.id)} aria-expanded={open === e.id}>
              <span className="ef-en font-semibold">{e.w} <span className="text-[12px] font-normal text-[var(--muted)]">{e.pos}</span></span>
              <span className="ef-ko flex items-center gap-1.5 text-right text-[13px] text-[var(--ef-ink-2)]">
                {e.ko}
                {c ? <Tag tone={isLeech(c) ? "bad" : c.stability >= 21 ? "ok" : "accent"}>{isLeech(c) ? "자주 틀림" : c.stability >= 21 ? "완료" : "학습 중"}</Tag> : null}
              </span>
            </button>
            {open === e.id ? <div className="pb-3"><ExampleBlock entry={e} /></div> : null}
          </li>
        );
      })}
    </ul>
  );
}

export function VocabScreen() {
  const app = useApp();
  const vocab = app.state.vocab ?? createVocabState();
  const now = app.now();
  const stats = React.useMemo(() => vocabStats(vocab, VOCAB, now), [vocab, now]);
  const [session, setSession] = React.useState<{ steps: VocabStep[]; title: string } | null>(null);
  const [query, setQuery] = React.useState("");

  const start = (title: string, spec: Parameters<typeof buildVocabSession>[4]) => {
    const steps = buildVocabSession(vocab, VOCAB, VOCAB_BY_ID, app.now(), spec);
    if (steps.length) setSession({ steps, title });
  };

  if (session) return <VocabSession steps={session.steps} title={session.title} onDone={() => setSession(null)} />;

  const left = Math.max(0, stats.goal - stats.today.newCount);
  return (
    <div className="space-y-4">
      <div>
        <Eyebrow>Word book · {VOCAB.length.toLocaleString()} words</Eyebrow>
        <h1 className="mt-1.5 text-[26px] font-semibold tracking-[-.04em]">단어장</h1>
        <p className="ef-ko mt-1 text-[14px] text-[var(--muted)]">예문 속에서 배우고, 영어 어순으로 뜻을 보고, 직접 떠올려 씁니다. 틀린 단어는 간격을 두고 다시 나옵니다.</p>
      </div>

      <Card className="p-4 md:p-5">
        <div className="flex items-center gap-4">
          <ProgressRing value={Math.min(100, (stats.today.newCount / Math.max(1, stats.goal)) * 100)} label="오늘" />
          <div className="min-w-0 flex-1">
            <div className="text-[13px] text-[var(--muted)]">오늘의 새 단어</div>
            <div className="ef-num text-[26px] font-semibold tracking-[-.03em]"><NumberTicker value={stats.today.newCount} /> <span className="text-[16px] text-[var(--muted)]">/ {stats.goal}</span></div>
            <div className="mt-0.5 flex flex-wrap gap-1.5 text-[12px]">
              <Tag tone="warn"><RotateCcw className="size-3" /> 복습 {stats.due}</Tag>
              {stats.streakDays ? <Tag tone="bad"><Flame className="size-3" /> {stats.streakDays}일 연속</Tag> : null}
              {stats.accuracy7d !== null ? <Tag tone="ok"><Target className="size-3" /> 7일 정답률 {stats.accuracy7d}%</Tag> : null}
            </div>
          </div>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <Button variant="primary" size="lg" onClick={() => start("새 단어 10개", { newCount: 10, reviewCount: Math.min(stats.due, 20) })}>
            <BookOpen className="size-4" /> {left ? `새 단어 10개 (오늘 ${left}개 남음)` : "새 단어 10개 더"}
          </Button>
          <Button variant="secondary" size="lg" disabled={!stats.due} onClick={() => start("복습", { newCount: 0, reviewCount: 50 })}>
            <RotateCcw className="size-4" /> 복습 {stats.due}개
          </Button>
          <Button variant="secondary" size="lg" disabled={!stats.leeches.length} onClick={() => start("자주 틀리는 단어", { newCount: 0, reviewCount: 30, leechesOnly: true })}>
            자주 틀리는 단어 {stats.leeches.length}개
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] text-[var(--muted)]">
          하루 목표
          {[20, 30, 50, 80, 100].map((n) => (
            <Button key={n} size="sm" variant={stats.goal === n ? "primary" : "secondary"} aria-pressed={stats.goal === n} onClick={() => app.updateVocab((v) => ({ ...v, dailyNew: n }))}>{n}</Button>
          ))}
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-4"><div className="text-[12px] text-[var(--muted)]">배운 단어</div><div className="ef-num text-[22px] font-semibold"><NumberTicker value={stats.learned} /></div></Card>
        <Card className="p-4"><div className="text-[12px] text-[var(--muted)]">장기 기억 (3주+)</div><div className="ef-num text-[22px] font-semibold"><NumberTicker value={stats.mastered} /></div></Card>
        <Card className="p-4"><div className="text-[12px] text-[var(--muted)]">자주 틀리는 단어</div><div className="ef-num text-[22px] font-semibold"><NumberTicker value={stats.leeches.length} /></div></Card>
      </div>

      <Card className="p-4 md:p-5">
        <Eyebrow>단어 묶음 · 새 단어를 어디서 가져올지</Eyebrow>
        <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="단어 묶음">
          {SETS.map((s) => {
            const b = s === "all" ? { total: VOCAB.length, learned: stats.learned, mastered: stats.mastered } : stats.bySet[s] ?? { total: 0, learned: 0, mastered: 0 };
            const active = vocab.focus === s;
            return (
              <Pressable
                key={s}
                role="radio"
                aria-checked={active}
                onClick={() => app.updateVocab((v) => ({ ...v, focus: s }))}
                className={cn("rounded-2xl border p-3", active ? "border-[var(--foreground)] bg-[var(--surface-strong)] ring-2 ring-[var(--foreground)]/10" : "border-[var(--line)] bg-[var(--surface-strong)]")}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[14px] font-semibold">{s === "all" ? "전체 (BIG VOCA부터)" : SET_LABEL_KO[s]}</span>
                  <span className="ef-num text-[12px] text-[var(--muted)]">{b.learned} / {b.total}</span>
                </div>
                <Progress value={b.total ? (b.learned / b.total) * 100 : 0} className="mt-2" />
              </Pressable>
            );
          })}
        </div>
      </Card>

      {stats.missed.length ? (
        <Card className="p-4 md:p-5">
          <Eyebrow>많이 틀린 단어</Eyebrow>
          <ul className="mt-2 divide-y divide-[var(--line)]">
            {stats.missed.slice(0, 10).map((m) => (
              <li key={m.id} className="flex items-baseline justify-between gap-3 py-2">
                <span className="ef-en font-semibold">{VOCAB_BY_ID[m.id]?.w}</span>
                <span className="ef-ko flex items-center gap-2 text-[13px] text-[var(--ef-ink-2)]">{VOCAB_BY_ID[m.id]?.ko}<Tag tone="bad">✕{m.wrong}</Tag><Tag tone="ok"><Check className="size-3" />{m.right}</Tag></span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card className="p-4 md:p-5">
        <label className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-strong)] px-3">
          <Search className="size-4 text-[var(--muted)]" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="단어나 뜻으로 찾기 (예: cabin, 공항)" aria-label="단어 찾기" className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
        </label>
        <div className="mt-2"><WordList query={query} /></div>
      </Card>

      <Card className="p-4 md:p-5">
        <Eyebrow>어떻게 외우나요</Eyebrow>
        <ul className="ef-ko mt-2 list-disc space-y-1 pl-5 text-[13px] text-[var(--ef-ink-2)]">
          <li><b>예문 속에서 배우기</b> — 단어 하나만이 아니라 쉬운 예문, 한국어 뜻, 영어 어순으로 본 뜻을 함께 봅니다.</li>
          <li><b>바로 떠올리기</b> — 배운 직후 뜻을 고르고, 블록이 끝나면 한국어 문장을 보고 영어 단어를 직접 씁니다 (인출 연습).</li>
          <li><b>맞힐 때까지 다시</b> — 틀린 단어는 몇 장 뒤에 다시 나와 한 번 맞혀야 넘어갑니다 (연속 재학습).</li>
          <li><b>간격 복습</b> — 잊어버릴 즈음에 다시 나옵니다 (FSRS 간격 반복). 자주 틀리는 단어는 먼저, 따로 모아 볼 수 있습니다.</li>
        </ul>
      </Card>
    </div>
  );
}
