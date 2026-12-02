"use client";
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, BookOpen, Check, ChevronDown, Flame, Lightbulb, RotateCcw, Search, Target, X } from "lucide-react";
import { VOCAB, VOCAB_BY_ID, SET_LABEL_KO, type VocabEntry } from "../../content/vocab";
import {
  blankOrder, buildVocabSession, checkRecall, closeReason, clozeSentence, createVocabState, halfHint, isLeech, recordVocab, splitOrder, tierOf, vocabStats,
  type RecallVerdict, type VocabStep,
} from "../../core/vocab";
import { useApp } from "../store";
import { useNav } from "../app";
import { otherExamples, wordForms } from "../../core/forms";
import { BotBubble, HintBot, type BotMood } from "../hintbot";
import { ListenText, speak } from "../speech";
import {
  Button, Card, EmptyState, Eyebrow, IconButton, Kbd, NumberTicker, useMediaQuery, Pressable, Progress, ProgressRing, RevealGroup, RevealItem, Tag, cn, useReduced,
} from "../kit";

const SETS = ["all", "basic", "advanced", "daily", "expression", "emotion", "phrasal", "bigvoca", "business", "engineering", "science", "math"] as const;
const SET_TITLE: Record<string, string> = { all: "전체 (기초+심화 섞어서)", basic: "기초 4000", advanced: "심화 4000" };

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

/** The example as the question: the target's form blanked as "(        )", filled in once answered. */
function ClozeLine({ entry, answer }: { entry: VocabEntry; answer: string | null }) {
  const [before, after = ""] = clozeSentence(entry).split("____");
  const width = Math.max(6, (entry.f ?? entry.w).length + 2);
  return (
    <p className="ef-en mt-1 text-[20px] font-medium leading-8 tracking-[-.01em] md:mt-1.5 md:text-[22px] md:leading-9" data-testid="vocab-cloze">
      {before}
      <span className={cn("mx-0.5 inline-block rounded-lg border-b-2 px-1 text-center", answer ? "border-[var(--ef-accent)] text-[var(--ef-accent-ink)]" : "border-[var(--muted)]/50 text-transparent")} style={{ minWidth: `${width * 0.62}em` }}>
        {answer ?? "\u00a0"}
      </span>
      {after}
    </p>
  );
}

/** The example with the target word emphasised; speakers at two speeds, words lit as they are spoken. */
function Example({ entry, size = "lg" }: { entry: VocabEntry; size?: "md" | "lg" }) {
  return <ListenText text={entry.ex} emphasis={entry.f ?? entry.w} label="예문" size={size} />;
}

function WordHead({ entry }: { entry: VocabEntry }) {
  return (
    <div>
      <ListenText text={entry.w} label="단어" size="xl" />
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-[13px] text-[var(--muted)]">{entry.pos}</span>
        <span className="ef-ko text-[18px] font-medium">{entry.ko}</span>
      </div>
    </div>
  );
}

function ExampleBlock({ entry, blank }: { entry: VocabEntry; blank?: boolean }) {
  return (
    <div className="space-y-2.5 rounded-2xl bg-[var(--background)] p-3.5">
      {blank ? <p className="ef-en text-[17px] leading-7">{clozeSentence(entry)}</p> : <Example entry={entry} />}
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
  intro: boolean;
  verdict: RecallVerdict;
}

/** Word study after an answer: meaning, the forms worth knowing (the one in this sentence marked), other examples. */
function WordStudy({ entry }: { entry: VocabEntry }) {
  const forms = React.useMemo(() => wordForms(entry), [entry]);
  const more = React.useMemo(() => otherExamples(entry, VOCAB, 3), [entry]);
  const used = (entry.f ?? entry.w).toLowerCase();
  return (
    <div className="space-y-3" data-testid="word-study">
      <WordHead entry={entry} />
      {forms.length ? (
        <div>
          <div className="mb-1.5 text-[12px] font-semibold text-[var(--muted)]">자주 쓰는 형태</div>
          <ul className="flex flex-wrap gap-1.5">
            {forms.map((f) => {
              const hit = f.form.toLowerCase() === used;
              return (
                <li key={f.label} className={cn("rounded-xl border px-2.5 py-1.5", hit ? "border-transparent bg-[var(--ef-brand)] text-white" : "border-[var(--line)] bg-[var(--surface-strong)]")}>
                  <div className={cn("text-[10.5px] font-semibold", hit ? "text-white/80" : "text-[var(--muted)]")}>{f.label}{hit ? " · 이 문장" : ""}</div>
                  <div className="ef-en text-[15px] font-semibold">{f.form}</div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
      <ExampleBlock entry={entry} />
      {more.length ? (
        <div>
          <div className="mb-1.5 text-[12px] font-semibold text-[var(--muted)]">이 단어가 쓰인 다른 문장</div>
          <ul className="space-y-1.5">
            {more.map((m) => (
              <li key={m.id} className="rounded-xl border border-[var(--line)] px-3 py-2">
                <ListenText text={m.ex} emphasis={entry.w} label="문장" size="md" />
                <p className="ef-ko text-[12.5px] text-[var(--muted)]">{m.exKo}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/** The visible area (above the on-screen keyboard), so a fixed screen can fit it exactly. */
function useVisualViewport(): { top: number; height: number } {
  const [v, setV] = React.useState({ top: 0, height: typeof window === "undefined" ? 800 : window.innerHeight });
  React.useEffect(() => {
    const vp = window.visualViewport;
    const on = () => setV({ top: vp ? vp.offsetTop : 0, height: vp ? vp.height : window.innerHeight });
    on();
    vp?.addEventListener("resize", on);
    vp?.addEventListener("scroll", on);
    window.addEventListener("resize", on);
    return () => {
      vp?.removeEventListener("resize", on);
      vp?.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return v;
}

const AUTO_KEY = "ef-vocab-auto-next";
const isFine = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Keyboard-first word quiz: one input that never leaves the screen (so focus and the phone keyboard stay up), the card
 * above it swaps. Enter checks, a right answer moves on by itself (or as soon as the next word is typed), Enter again
 * after a close one; after a miss the word is typed once to go on. Shift+Enter passes, ↑ asks the bot for a hint,
 * ↓ plays the word, Esc ends.
 */
function VocabSession({ steps: initial, title, onDone }: { steps: VocabStep[]; title: string; onDone: () => void }) {
  const app = useApp();
  const nav = useNav();
  const phone = useMediaQuery("(max-width: 767px)");
  const vv = useVisualViewport();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  // Phones: the page itself never scrolls during a session — the screen is exactly the area above the keyboard.
  React.useEffect(() => {
    if (!phone) return;
    const html = document.documentElement;
    const prev = [html.style.overflow, document.body.style.overflow];
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev[0];
      document.body.style.overflow = prev[1];
    };
  }, [phone]);
  // Focus mode: no tab bar or top bar, so the answer bar sits right above the keyboard.
  React.useEffect(() => {
    nav.setFocus(true);
    return () => nav.setFocus(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const reduced = useReduced();
  const [steps, setSteps] = React.useState(initial);
  const [i, setI] = React.useState(0);
  const [typed, setTyped] = React.useState("");
  const [answered, setAnswered] = React.useState("");
  const [verdict, setVerdict] = React.useState<RecallVerdict | "pass" | null>(null);
  const [hints, setHints] = React.useState(0);
  const [hold, setHold] = React.useState(false);
  const [auto, setAuto] = React.useState(true);
  const [log, setLog] = React.useState<Answered[]>([]);
  const [shake, setShake] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const step = steps[i];
  const entry = step ? VOCAB_BY_ID[step.id] : undefined;
  const done = !step;
  const form = entry ? entry.f ?? entry.w : "";

  React.useEffect(() => {
    try {
      setAuto(window.localStorage.getItem(AUTO_KEY) !== "off");
    } catch {}
  }, []);
  const toggleAuto = () =>
    setAuto((a) => {
      try {
        window.localStorage.setItem(AUTO_KEY, a ? "off" : "on");
      } catch {}
      return !a;
    });

  // A step whose word is no longer in the book (data updated) is skipped.
  React.useEffect(() => {
    if (step && !entry) setI((k) => k + 1);
  }, [step, entry]);

  const focus = React.useCallback(() => {
    const el = inputRef.current;
    if (el && document.activeElement !== el) el.focus({ preventScroll: true });
  }, []);
  React.useEffect(() => {
    setVerdict(null);
    setHints(0);
    setHold(false);
    setAnswered("");
    scrollRef.current?.scrollTo({ top: 0 });
    // Same input element across cards: on phones the keyboard stays up, on desktop typing continues with no click.
    if (isFine() || document.activeElement === inputRef.current) focus();
  }, [i, focus]);

  const requeue = () =>
    setSteps((s) => {
      if (!step || (step.retry ?? 0) >= 2) return s;
      const at = Math.min(s.length, i + 5);
      return [...s.slice(0, at), { kind: "recall", id: step.id, prompt: "context", retry: (step.retry ?? 0) + 1 }, ...s.slice(at)];
    });

  const record = (v: RecallVerdict) => {
    if (!step) return;
    app.updateVocab((s) => recordVocab(s, step.id, { intro: step.intro }, v, app.now(), !step.retry));
    setLog((l) => [...l, { id: step.id, intro: !!step.intro, verdict: v }]);
  };

  const missed = verdict === "wrong" || verdict === "pass";
  const copied = !!entry && missed && checkRecall(entry, typed, "context") === "correct";
  const canNext = !!verdict && (!missed || copied);
  const next = React.useCallback(() => {
    setTyped("");
    setI((k) => k + 1);
  }, []);

  const submit = () => {
    if (!entry || verdict) return;
    if (!typed.trim()) {
      setShake((k) => k + 1);
      return;
    }
    const raw = checkRecall(entry, typed, step.prompt);
    const v: RecallVerdict = hints && raw === "correct" ? "close" : raw;
    setVerdict(v);
    setAnswered(typed);
    record(v);
    if (v === "wrong") {
      requeue();
      setTyped("");
      setShake((k) => k + 1);
    }
    speak(form);
  };

  const pass = () => {
    if (!entry || verdict) return;
    setVerdict("pass");
    setAnswered("");
    setTyped("");
    record("wrong");
    requeue();
    speak(form);
    focus();
  };

  const hint = () => {
    if (verdict) return;
    setHints((h) => Math.min(2, h + 1));
    focus();
  };

  // Phones: a new hint or the result scrolls into view inside the card area (the page itself stays put).
  React.useEffect(() => {
    if (!phone || (!hints && !verdict)) return;
    const box = scrollRef.current;
    const t = setTimeout(() => {
      if (!box) return;
      const all = box.querySelectorAll<HTMLElement>(verdict ? "[data-testid='vocab-verdict']" : "[data-hint]");
      const el = all[all.length - 1];
      if (!el) return;
      const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 12;
      box.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
    }, 60);
    return () => clearTimeout(t);
  }, [hints, verdict, phone, reduced]);

  // A right answer moves on by itself unless the learner holds the card (↓, or the study panel).
  React.useEffect(() => {
    if (verdict !== "correct" || !auto || hold) return;
    const t = setTimeout(next, 900);
    return () => clearTimeout(t);
  }, [verdict, auto, hold, next]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter") {
      e.preventDefault();
      if (e.shiftKey) return pass();
      if (!verdict) return submit();
      if (canNext) return next();
      setShake((k) => k + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      hint();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (verdict) {
        setHold(true);
        speak(entry?.ex ?? "");
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onDone();
    }
  };

  // Desktop: if focus wandered (a click elsewhere), typing or the shortcut keys bring it back to the answer box.
  const keyRef = React.useRef(onKey);
  keyRef.current = onKey;
  React.useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const el = inputRef.current;
      const t = e.target as HTMLElement | null;
      if (!el || t === el || (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector("[role='dialog']")) return;
      if (e.key.length === 1 || ["Enter", "ArrowUp", "ArrowDown", "Escape"].includes(e.key)) {
        el.focus({ preventScroll: true });
        if (e.key.length !== 1) keyRef.current({ ...e, preventDefault: () => e.preventDefault(), nativeEvent: e } as unknown as React.KeyboardEvent<HTMLInputElement>);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const onChange = (v: string) => {
    // Typing the next word right after a correct answer moves on and keeps the new letters.
    if (verdict === "correct" && v.length > answered.length && v.startsWith(answered)) {
      setI((k) => k + 1);
      setTyped(v.slice(answered.length));
      return;
    }
    setTyped(v);
  };

  if (done) {
    const tests = log;
    const right = tests.filter((a) => a.verdict !== "wrong").length;
    const missedIds = [...new Set(log.filter((a) => a.verdict === "wrong").map((a) => a.id))];
    const learned = new Set(log.filter((a) => a.intro).map((a) => a.id)).size;
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <section className="ef-hero p-6 text-center">
          <div className="relative z-[1]">
            <div className="flex justify-center"><HintBot mood="happy" onClick={() => undefined} hintsLeft={0} size={84} /></div>
            <div className="mt-2 text-[13px] font-semibold text-white/80">{title}</div>
            <h2 className="text-[26px] font-bold tracking-[-.03em]">세션 완료!</h2>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[{ l: "새 단어", v: learned, s: "" }, { l: "정답률", v: tests.length ? Math.round((right / tests.length) * 100) : 0, s: "%" }, { l: "틀린 단어", v: missedIds.length, s: "" }].map((x) => (
                <div key={x.l} className="rounded-2xl bg-white/15 p-3"><div className="text-[12px] text-white/80">{x.l}</div><div className="ef-num text-[24px] font-bold"><NumberTicker value={x.v} />{x.s}</div></div>
              ))}
            </div>
          </div>
        </section>
        {missedIds.length ? (
          <Card className="p-4">
            <Eyebrow>이번에 틀린 단어 · 다음 복습에 먼저 나옵니다</Eyebrow>
            <RevealGroup as="ul" className="mt-2 divide-y divide-[var(--line)]">
              {missedIds.map((id) => (
                <RevealItem as="li" key={id} className="flex items-baseline justify-between gap-3 py-2">
                  <span className="ef-en font-semibold">{VOCAB_BY_ID[id]?.w}</span>
                  <span className="ef-ko text-right text-[13px] text-[var(--ef-ink-2)]">{VOCAB_BY_ID[id]?.ko}</span>
                </RevealItem>
              ))}
            </RevealGroup>
          </Card>
        ) : null}
        <Button variant="primary" size="lg" className="w-full" onClick={onDone}>단어 학습으로</Button>
      </div>
    );
  }

  if (!entry) return null;
  const card = app.state.vocab?.cards[entry.id];
  const mood: BotMood = verdict === "correct" ? "happy" : verdict === "wrong" || verdict === "pass" ? "sad" : hints ? "think" : "idle";
  const message =
    verdict === "correct"
      ? "정답!"
      : verdict === "close"
        ? hints && checkRecall(entry, answered, step.prompt) === "correct"
          ? "정답 · 힌트를 봤으니 조금 일찍 다시 나와요"
          : closeReason(entry, answered) === "form"
            ? `단어는 맞아요 · 이 문장에서는 ${form}`
            : `거의 맞았어요 · 철자는 ${form}`
        : verdict === "pass"
          ? `정답은 ${form} · 한 번 따라 쓰면 넘어가요`
          : verdict === "wrong"
            ? `정답은 ${form} · 한 번 따라 쓰면 넘어가요`
            : null;

  return (
    <div
      className={phone ? "fixed inset-x-0 z-50 flex flex-col bg-[var(--background)]" : "mx-auto max-w-2xl pb-8"}
      style={phone ? { top: vv.top, height: vv.height } : undefined}
      data-testid="vocab-session"
    >
      <div className={cn("flex items-center gap-3", phone && "ef-session-top shrink-0 px-4 pb-2")}>
        <IconButton label="세션 종료" variant="ghost" onClick={onDone} className="-ml-2 text-[var(--muted)]"><X className="size-5" /></IconButton>
        <div className="min-w-0 flex-1">
          <div className="flex justify-between text-[12px]">
            <span className="font-semibold">{title}</span>
            <span className="ef-num text-[var(--muted)]" data-testid="vocab-progress">{i + 1} / {steps.length}</span>
          </div>
          <Progress value={((i + (verdict ? 1 : 0)) / steps.length) * 100} className="mt-1.5" />
        </div>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={toggleAuto} aria-pressed={auto} className={cn("dd-focus shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold", auto ? "bg-[var(--ef-brand-soft)] text-[var(--ef-brand-ink)]" : "bg-[var(--ef-track)] text-[var(--muted)]")} title="정답이면 자동으로 다음 카드">
          자동 넘김 {auto ? "ON" : "OFF"}
        </button>
      </div>

      <div ref={scrollRef} className={phone ? "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-3" : undefined}>
      <AnimatePresence mode={phone ? "wait" : "popLayout"} initial={false}>
        <motion.div
          key={`${i}-${step.id}`}
          className={phone ? "mt-1" : "mt-5"}
          data-testid="vocab-card"
          data-step={i}
          data-prompt={step.prompt}
          initial={reduced || phone ? { opacity: 0 } : { opacity: 0, x: 40, scale: 0.98 }}
          animate={reduced || phone ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
          exit={reduced || phone ? { opacity: 0 } : { opacity: 0, x: -40, scale: 0.98 }}
          transition={phone ? { duration: 0.1 } : { type: "spring", stiffness: 520, damping: 40, mass: 0.7 }}
        >
          <Card className={cn("space-y-3.5 p-4 transition-shadow duration-300 md:space-y-4 md:p-6", verdict === "correct" && "shadow-[0_0_0_3px_var(--ef-ok-fill),0_10px_30px_rgba(48,177,88,.18)]", missed && "shadow-[0_0_0_3px_var(--ef-bad-fill)]")}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {step.intro ? <Tag tone="accent">새 단어</Tag> : step.review ? <Tag tone="warn">복습</Tag> : step.retry ? <Tag tone="bad">다시 · {step.retry}</Tag> : <Tag tone="violet">한 번 더</Tag>}
                  <Tag>{tierOf(entry) === "basic" ? "기초" : "심화"} · {SET_LABEL_KO[entry.set]}</Tag>
                  {isLeech(card) ? <Tag tone="bad">자주 틀림</Tag> : null}
                </div>
                <div className="mt-2 hidden text-[12px] text-[var(--muted)] md:block">빈칸에 들어갈 영어 · 문장에 맞는 형태로</div>
              </div>
              <HintBot mood={mood} onClick={hint} hintsLeft={verdict ? 0 : 2 - hints} size={phone ? 48 : 64} still={phone} className="-mr-1 -mt-1" />
            </div>

            <ClozeLine entry={entry} answer={verdict ? form : null} />
            <div>
              <div className="mb-1 text-[11px] font-semibold text-[var(--muted)]">영어 어순으로 읽으면</div>
              <OrderLine entry={entry} />
            </div>

            <AnimatePresence initial={false}>
              {!verdict && hints >= 1 ? (
                <BotBubble key="h1" data-hint>
                  <span className="text-[12px] font-semibold text-[var(--ef-brand-ink)]">힌트 1 · 철자 절반</span>
                  <span className="ef-en mt-0.5 block text-[22px] tracking-[.18em] text-[var(--ef-accent-ink)]" data-testid="vocab-hint-half">{halfHint(entry)}</span>
                </BotBubble>
              ) : null}
              {!verdict && hints >= 2 ? (
                <BotBubble key="h2" data-hint>
                  <span className="block" data-testid="vocab-hint-example">
                    <span className="text-[12px] font-semibold text-[var(--ef-brand-ink)]">힌트 2 · 뜻과 해석</span>
                    {entry.f && entry.f.toLowerCase() !== entry.w.toLowerCase() ? (
                      <span className="ef-ko mt-0.5 block">기본형 <b className="ef-en">{entry.w}</b> <span className="text-[var(--muted)]">{entry.pos}</span> · {entry.ko} — 문장에 맞게 형태를 바꾸세요</span>
                    ) : (
                      <span className="ef-ko mt-0.5 block"><span className="text-[var(--muted)]">{entry.pos}</span> {entry.ko} · 첫 글자 <b className="ef-en">{form[0]}</b> · {form.replace(/ /g, "").length}글자{form.includes(" ") ? ` (${form.split(" ").length}단어)` : ""}</span>
                    )}
                    <span className="ef-ko block text-[13px] text-[var(--ef-ink-2)]">{entry.exKo}</span>
                  </span>
                </BotBubble>
              ) : null}
            </AnimatePresence>

            {verdict ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="space-y-3" data-testid="vocab-verdict" onPointerDown={() => setHold(true)}>
                <p className={cn("ef-ko flex items-center gap-2 rounded-2xl px-4 py-3 text-[15px] font-bold", verdict === "correct" ? "bg-[var(--ef-ok-soft)] text-[var(--ef-ok)]" : verdict === "close" ? "bg-[var(--ef-warn-soft)] text-[var(--ef-warn)]" : "bg-[var(--ef-bad-soft)] text-[var(--ef-bad)]")}>
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-white", verdict === "correct" ? "bg-[var(--ef-ok-fill)]" : verdict === "close" ? "bg-[var(--ef-warn-fill)]" : "bg-[var(--ef-bad-fill)]")}>{verdict === "correct" ? <Check className="size-4" /> : verdict === "close" ? "!" : <X className="size-4" />}</span>
                  <span className="min-w-0">
                    {message}
                    {missed && answered ? <span className="ef-en block text-[12.5px] font-medium opacity-80">내 답: <s>{answered}</s></span> : null}
                  </span>
                </p>
                {verdict === "correct" && auto && !hold ? (
                  <p className="text-center text-[12px] text-[var(--muted)]">곧 다음 카드 · 단어 공부를 보려면 ↓ 또는 아래를 누르세요</p>
                ) : null}
                {verdict !== "correct" || hold || !auto ? <WordStudy entry={entry} /> : (
                  <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setHold(true)} className="dd-focus w-full rounded-2xl border border-dashed border-[var(--line)] py-2.5 text-[13px] font-semibold text-[var(--ef-brand-ink)]">단어 공부 보기 (형태 · 다른 예문)</button>
                )}
              </motion.div>
            ) : null}
          </Card>
        </motion.div>
      </AnimatePresence>
      </div>

      {/* The answer bar: the same input for every card; on phones it sits right above the keyboard. */}
      <div className={phone ? "shrink-0 border-t border-[var(--line)] bg-[var(--background)] px-4 pb-[max(env(safe-area-inset-bottom,0px),8px)] pt-2" : "mt-4"}>
        <div className="mx-auto max-w-2xl">
          <motion.form
            key={shake}
            animate={shake && !reduced ? { x: [0, -10, 10, -6, 6, 0] } : {}}
            transition={{ duration: 0.32 }}
            onSubmit={(e) => e.preventDefault()}
            className="flex gap-2"
          >
            <input
              ref={inputRef}
              value={typed}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={onKey}
              aria-label={missed ? "정답 따라 쓰기" : "영어 단어"}
              id="vocab-answer"
              data-copy={missed ? form : undefined}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint={verdict ? "next" : "done"}
              lang="en"
              placeholder={missed ? `따라 쓰기: ${form}` : verdict ? "Enter로 다음" : "빈칸의 영어를 쓰세요"}
              className={cn(
                "dd-focus ef-en h-14 min-w-0 flex-1 rounded-2xl border-2 bg-[var(--surface-strong)] px-4 text-[19px] font-medium transition-colors",
                verdict === "correct" ? "border-[var(--ef-ok-fill)] text-[var(--ef-ok)]" : verdict === "close" ? "border-[var(--ef-warn-fill)]" : missed ? (copied ? "border-[var(--ef-ok-fill)]" : "border-[var(--ef-bad-fill)]") : "border-[var(--line)] focus:border-[var(--ef-brand)]",
              )}
            />
            <Button
              type="button"
              variant="primary"
              size="lg"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => (!verdict ? submit() : canNext ? next() : setShake((k) => k + 1))}
              disabled={verdict ? !canNext : !typed.trim()}
              className="h-14 min-w-[84px] rounded-2xl"
            >
              {verdict ? <>다음 <ArrowRight className="size-4" /></> : "확인"}
            </Button>
          </motion.form>
          <div className="mt-2 flex items-center gap-2">
            {!verdict ? (
              <>
                <Button variant="secondary" size="sm" onMouseDown={(e) => e.preventDefault()} onClick={hint} disabled={hints >= 2} className="rounded-full">
                  <Lightbulb className="size-3.5" /> {hints === 0 ? "힌트 1 · 절반 보기" : "힌트 2 · 뜻·해석"}
                </Button>
                <Button variant="ghost" size="sm" onMouseDown={(e) => e.preventDefault()} onClick={pass} className="rounded-full">패스</Button>
              </>
            ) : (
              <Button variant="ghost" size="sm" onMouseDown={(e) => e.preventDefault()} onClick={() => { setHold(true); speak(entry.ex); }} className="rounded-full">예문 다시 듣기</Button>
            )}
            <span className="ef-kbd-hint ml-auto items-center gap-2.5 text-[11px] text-[var(--muted)]">
              <span><Kbd>Enter</Kbd> {verdict ? "다음" : "확인"}</span>
              <span><Kbd>Shift</Kbd>+<Kbd>Enter</Kbd> 패스</span>
              <span><Kbd>↑</Kbd> 힌트</span>
              <span><Kbd>↓</Kbd> 듣기</span>
              <span><Kbd>Esc</Kbd> 종료</span>
            </span>
          </div>
        </div>
      </div>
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

  // The mix of advanced words follows the learner's level; past the daily goal the extra words get harder.
  const level = app.state.diagnostics[app.state.diagnostics.length - 1]?.cefrPoint ?? app.state.profile.startLevel;
  const baseShare = level === "A1" || level === "A2" ? 0.2 : level === "B1" ? 0.3 : level === "B2" ? 0.4 : 0.5;
  const advancedShare = stats.today.newCount >= stats.goal ? Math.min(0.8, baseShare + 0.3) : baseShare;
  const start = (title: string, spec: Parameters<typeof buildVocabSession>[4]) => {
    const steps = buildVocabSession(vocab, VOCAB, VOCAB_BY_ID, app.now(), { advancedShare, ...spec });
    if (steps.length) setSession({ steps, title });
  };
  const tierCount = React.useMemo(() => {
    const c = { basic: { total: 0, learned: 0 }, advanced: { total: 0, learned: 0 } };
    for (const e of VOCAB) {
      const t = c[tierOf(e)];
      t.total++;
      if (vocab.cards[e.id]) t.learned++;
    }
    return c;
  }, [vocab]);

  if (session) return <VocabSession steps={session.steps} title={session.title} onDone={() => setSession(null)} />;

  const left = Math.max(0, stats.goal - stats.today.newCount);
  const pct = Math.min(100, (stats.today.newCount / Math.max(1, stats.goal)) * 100);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-[26px] font-bold tracking-[-.04em] md:text-[32px]">단어 학습</h1>
        <p className="ef-ko mt-0.5 text-[14px] text-[var(--muted)]">
          {VOCAB.length.toLocaleString()}단어 · 기초 {tierCount.basic.total.toLocaleString()} + 심화 {tierCount.advanced.total.toLocaleString()} · 예문 빈칸에 문장에 맞는 형태로 씁니다
        </p>
      </header>

      <section className="ef-hero p-5 md:p-6">
        <div className="relative z-[1]">
          <div className="flex items-center gap-4">
            <div className="relative grid size-[84px] shrink-0 place-items-center">
              <svg viewBox="0 0 84 84" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="42" cy="42" r="36" fill="none" stroke="rgba(255,255,255,.22)" strokeWidth="8" />
                <circle cx="42" cy="42" r="36" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeDasharray={2 * Math.PI * 36} strokeDashoffset={2 * Math.PI * 36 * (1 - pct / 100)} style={{ transition: "stroke-dashoffset .6s ease" }} />
              </svg>
              <span className="ef-num text-[18px] font-bold" role="img" aria-label={`오늘 ${Math.round(pct)}%`}>{Math.round(pct)}%</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold text-white/80">오늘의 새 단어</div>
              <div className="ef-num text-[32px] font-bold leading-tight tracking-[-.03em]"><NumberTicker value={stats.today.newCount} /><span className="text-[18px] text-white/70"> / {stats.goal}</span></div>
              <div className="mt-1 flex flex-wrap gap-1.5 text-[12px] font-semibold">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/18 px-2 py-0.5"><RotateCcw className="size-3" /> 복습 {stats.due}</span>
                {stats.streakDays ? <span className="inline-flex items-center gap-1 rounded-full bg-white/18 px-2 py-0.5"><Flame className="size-3" /> {stats.streakDays}일 연속</span> : null}
                {stats.accuracy7d !== null ? <span className="inline-flex items-center gap-1 rounded-full bg-white/18 px-2 py-0.5"><Target className="size-3" /> 정답률 {stats.accuracy7d}%</span> : null}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => start(left ? "오늘의 단어" : "추가 단어 (더 어려운 단어)", { newCount: 10, reviewCount: Math.min(stats.due, 20) })}
            className="dd-focus mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-white text-[16px] font-bold text-[var(--ef-brand-ink)] shadow-sm transition active:scale-[.98]"
          >
            <BookOpen className="size-5" /> {left ? `단어 10개 시작 · 오늘 ${left}개 남음` : "단어 10개 더 · 더 어려운 단어"}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-2.5">
        <Pressable disabled={!stats.due} onClick={() => start("복습", { newCount: 0, reviewCount: 50 })} className="ef-card flex items-center gap-3 rounded-[20px] bg-[var(--surface-strong)] p-3.5 text-left disabled:opacity-50" aria-label={`복습 ${stats.due}개`}>
          <span className="ef-icon-tile size-10 shrink-0" style={{ background: "var(--ef-act-review-soft)", color: "var(--ef-act-review)" }}><RotateCcw className="size-5" /></span>
          <span className="min-w-0"><span className="block text-[14px] font-semibold">복습</span><span className="ef-num block text-[13px] text-[var(--muted)]">{stats.due}개 대기</span></span>
        </Pressable>
        <Pressable disabled={!stats.leeches.length} onClick={() => start("자주 틀리는 단어", { newCount: 0, reviewCount: 30, leechesOnly: true })} className="ef-card flex items-center gap-3 rounded-[20px] bg-[var(--surface-strong)] p-3.5 text-left disabled:opacity-50" aria-label={`자주 틀리는 단어 ${stats.leeches.length}개`}>
          <span className="ef-icon-tile size-10 shrink-0" style={{ background: "var(--ef-bad-soft)", color: "var(--ef-bad)" }}><Target className="size-5" /></span>
          <span className="min-w-0"><span className="block text-[14px] font-semibold">자주 틀리는</span><span className="ef-num block text-[13px] text-[var(--muted)]">{stats.leeches.length}개</span></span>
        </Pressable>
      </div>

      <Card className="grid grid-cols-3 divide-x divide-[var(--line)] p-0">
        {[
          { label: "배운 단어", value: stats.learned, color: "var(--ef-act-word)" },
          { label: "장기 기억", value: stats.mastered, color: "var(--ef-act-talk)" },
          { label: "자주 틀림", value: stats.leeches.length, color: "var(--ef-bad)" },
        ].map((x) => (
          <div key={x.label} className="px-3 py-3.5 text-center">
            <div className="ef-num text-[22px] font-bold" style={{ color: x.color }}><NumberTicker value={x.value} /></div>
            <div className="text-[12px] text-[var(--muted)]">{x.label}</div>
          </div>
        ))}
      </Card>

      <section>
        <h2 className="ef-section mb-2.5">단어 묶음</h2>
        <div className="ef-scroll-x -mx-4 flex gap-2 px-4 pb-1" role="radiogroup" aria-label="단어 묶음">
          {SETS.map((s) => {
            const b = s === "all" ? { total: VOCAB.length, learned: stats.learned } : s === "basic" || s === "advanced" ? tierCount[s] : stats.bySet[s] ?? { total: 0, learned: 0 };
            const active = vocab.focus === s;
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => app.updateVocab((v) => ({ ...v, focus: s }))}
                className={cn("dd-focus shrink-0 rounded-2xl border px-3.5 py-2.5 text-left transition", active ? "border-transparent bg-[var(--ef-brand)] text-white shadow-[0_6px_18px_rgba(91,76,245,.25)]" : "border-[var(--line)] bg-[var(--surface-strong)]")}
              >
                <span className="block whitespace-nowrap text-[14px] font-semibold">{SET_TITLE[s] ?? SET_LABEL_KO[s as keyof typeof SET_LABEL_KO]}</span>
                <span className={cn("ef-num block text-[12px]", active ? "text-white/80" : "text-[var(--muted)]")}>{b.learned.toLocaleString()} / {b.total.toLocaleString()}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-[var(--muted)]">
          <span className="mr-1">하루 목표</span>
          {[20, 30, 50, 80, 100].map((n) => (
            <button key={n} type="button" aria-pressed={stats.goal === n} onClick={() => app.updateVocab((v) => ({ ...v, dailyNew: n }))} className={cn("dd-focus ef-num h-8 rounded-full px-3.5 text-[13px] font-semibold transition", stats.goal === n ? "bg-[var(--foreground)] text-[var(--background)]" : "bg-[var(--surface-strong)] text-[var(--foreground)] ring-1 ring-[var(--line)]")}>{n}</button>
          ))}
        </div>
      </section>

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

      <Card className="p-0">
        <details className="group p-4 md:p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] font-semibold">어떻게 외우나요 <ChevronDown className="size-4 text-[var(--muted)] transition group-open:rotate-180" /></summary>
          <ul className="ef-ko mt-2 list-disc space-y-1 pl-5 text-[13px] text-[var(--ef-ink-2)]">
            <li><b>예문 속에서 떠올려 쓰기</b> — 영어 예문의 빈칸과 영어 어순으로 읽은 한국어를 보고 단어를 씁니다. 문장 구조와 단어를 함께 익힙니다.</li>
            <li><b>문장에 맞는 형태로</b> — riding, went, children, carefully처럼 문장이 요구하는 형태가 정답입니다.</li>
            <li><b>힌트는 두 번까지</b> — 절반 글자, 그다음 기본형과 해석. 힌트로 맞히면 조금 일찍 다시 나옵니다.</li>
            <li><b>틀리면 따라 쓰고 다시</b> — 정답을 한 번 써야 넘어가고, 몇 장 뒤 다시 나와 맞힐 때까지 반복합니다.</li>
            <li><b>간격 복습</b> — 잊어버릴 즈음 다시 나오고(FSRS), 자주 틀리는 단어는 매일 몇 개씩 돌아가며 섞입니다.</li>
            <li><b>기초+심화 섞기</b> — 수준에 맞춰 섞고, 하루 목표를 넘기면 더 어려운 단어가 나옵니다.</li>
          </ul>
        </details>
      </Card>
    </div>
  );
}
