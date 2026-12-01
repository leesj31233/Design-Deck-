"use client";
import * as React from "react";
import { Snail, Volume2 } from "lucide-react";
import { IconButton, cn } from "./kit";

/**
 * Reading lines aloud with the device's own voices (Web Speech API). Works in
 * Safari on iPhone/iPad and in desktop browsers without any permission; where
 * it is missing, the buttons simply do not appear.
 */

/** Higher-quality system voices first (neural/enhanced), then well-known natural US voices. */
const BEST = /enhanced|premium|natural|neural|siri/i;
const PREFERRED = /samantha|ava|allison|aaron|nicky|google us english|microsoft (aria|jenny|guy)|karen|daniel|serena/i;
let chosen: SpeechSynthesisVoice | null = null;

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

function voice(): SpeechSynthesisVoice | null {
  if (chosen || !canSpeak()) return chosen;
  const voices = window.speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  chosen = voices.find((v) => /en[-_]US/i.test(v.lang) && BEST.test(v.name)) ?? voices.find((v) => /en[-_]US/i.test(v.lang) && PREFERRED.test(v.name)) ?? voices.find((v) => PREFERRED.test(v.name)) ?? voices.find((v) => /en[-_]US/i.test(v.lang)) ?? voices[0] ?? null;
  return chosen;
}

if (canSpeak()) window.speechSynthesis.onvoiceschanged = () => (chosen = null);

/** Speaking rates: normal speech, and slow enough to hear each word and its stress. */
export const RATE = { normal: 0.95, slow: 0.62 } as const;

export function speak(text: string, opts: { slow?: boolean; rate?: number; onEnd?: () => void; onWord?: (charIndex: number) => void } = {}): void {
  if (!canSpeak()) return;
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = voice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? "en-US";
  u.rate = opts.rate ?? (opts.slow ? 0.8 : RATE.normal);
  u.onend = () => opts.onEnd?.();
  u.onerror = () => opts.onEnd?.();
  if (opts.onWord) u.onboundary = (e) => {
    if (e.name === "word" || e.name === undefined) opts.onWord!(e.charIndex);
  };
  s.speak(u);
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}

/** Reads several lines one after another (a whole conversation); onLine reports which line is playing. */
export function speakSequence(lines: string[], opts: { slow?: boolean; onLine?: (i: number) => void; onEnd?: () => void } = {}): void {
  if (!canSpeak() || !lines.length) return;
  const s = window.speechSynthesis;
  s.cancel();
  const v = voice();
  lines.forEach((text, i) => {
    const u = new SpeechSynthesisUtterance(text);
    if (v) u.voice = v;
    u.lang = v?.lang ?? "en-US";
    u.rate = opts.slow ? 0.8 : 0.95;
    u.onstart = () => opts.onLine?.(i);
    if (i === lines.length - 1) {
      u.onend = () => opts.onEnd?.();
      u.onerror = () => opts.onEnd?.();
    }
    s.speak(u);
  });
}

/** A small "read aloud" button. */
export function SpeakButton({ text, slow, className, label = "읽어 주기" }: { text: string; slow?: boolean; className?: string; label?: string }) {
  const [on, setOn] = React.useState(false);
  const [supported, setSupported] = React.useState(false);
  React.useEffect(() => setSupported(canSpeak()), []);
  React.useEffect(() => () => stopSpeaking(), []);
  if (!supported) return null;
  return (
    <IconButton
      type="button"
      variant="ghost"
      size="sm"
      label={label}
      aria-pressed={on}
      onClick={() => {
        if (on) {
          stopSpeaking();
          setOn(false);
          return;
        }
        setOn(true);
        speak(text, { slow, onEnd: () => setOn(false) });
      }}
      className={cn("shrink-0 rounded-full text-[var(--muted)]", on && "bg-[var(--ef-accent-soft)] text-[var(--ef-accent-ink)] hover:bg-[var(--ef-accent-soft)] dark:hover:bg-[var(--ef-accent-soft)]", className)}
    >
      <Volume2 className={cn("size-4", on && "animate-pulse")} />
    </IconButton>
  );
}

/* ───────────── Listen: speakers at two speeds, words lit as they are spoken ───────────── */

/** Word spans of a sentence: [start, end) character ranges. */
function wordSpans(text: string): [number, number][] {
  const out: [number, number][] = [];
  const re = /[A-Za-z0-9'’%$.,-]+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push([m.index, m.index + m[0].length]);
  return out;
}

/**
 * Plays `text` and reports which word is being spoken. Uses the voice's word boundaries; voices without them
 * (some iOS voices) get an estimate from word lengths at the chosen rate, so the highlight still follows the rhythm.
 */
function useReadAlong(text: string) {
  const [playing, setPlaying] = React.useState<null | "normal" | "slow">(null);
  const [word, setWord] = React.useState(-1);
  const timers = React.useRef<number[]>([]);
  const spans = React.useMemo(() => wordSpans(text), [text]);
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  React.useEffect(() => () => {
    clear();
    stopSpeaking();
  }, []);
  const play = (speed: "normal" | "slow") => {
    if (playing) {
      stopSpeaking();
      clear();
      setPlaying(null);
      setWord(-1);
      if (playing === speed) return;
    }
    let boundary = false;
    setPlaying(speed);
    setWord(0);
    const rate = RATE[speed];
    speak(text, {
      rate,
      onWord: (ci) => {
        boundary = true;
        clear();
        const k = spans.findIndex(([a, b]) => ci >= a && ci < b + 1);
        if (k >= 0) setWord(k);
      },
      onEnd: () => {
        clear();
        setPlaying(null);
        setWord(-1);
      },
    });
    // Fallback timing: about 0.3 s per word plus 0.06 s per letter at normal speed.
    let t = 250;
    spans.forEach(([a, b], k) => {
      timers.current.push(window.setTimeout(() => !boundary && setWord(k), t));
      t += (300 + (b - a) * 60) / rate;
    });
  };
  return { playing, word, spans, play };
}

/** Speaker buttons: normal speed and slow (snail), like a translator's listen button. */
function SpeakerPair({ playing, onPlay, label }: { playing: null | "normal" | "slow"; onPlay: (s: "normal" | "slow") => void; label: string }) {
  const [supported, setSupported] = React.useState(false);
  React.useEffect(() => setSupported(canSpeak()), []);
  if (!supported) return null;
  const on = "bg-[var(--ef-accent-soft)] text-[var(--ef-accent-ink)] hover:bg-[var(--ef-accent-soft)] dark:hover:bg-[var(--ef-accent-soft)]";
  return (
    <span className="inline-flex shrink-0 items-center">
      <IconButton type="button" variant="ghost" size="sm" label={`${label} 듣기`} aria-pressed={playing === "normal"} onClick={() => onPlay("normal")} className={cn("rounded-full text-[var(--muted)]", playing === "normal" && on)}>
        <Volume2 className={cn("size-4", playing === "normal" && "animate-pulse")} />
      </IconButton>
      <IconButton type="button" variant="ghost" size="sm" label={`${label} 천천히 듣기`} aria-pressed={playing === "slow"} onClick={() => onPlay("slow")} className={cn("rounded-full text-[var(--muted)]", playing === "slow" && on)}>
        <Snail className={cn("size-4", playing === "slow" && "animate-pulse")} />
      </IconButton>
    </span>
  );
}

/**
 * A sentence (or word) with listen buttons; while it plays, the spoken word is lit so the learner hears and sees
 * the rhythm. `emphasis` marks a part of the text (the target word) in bold.
 */
export function ListenText({ text, emphasis, className, label = "발음", size = "md" }: { text: string; emphasis?: string; className?: string; label?: string; size?: "md" | "lg" | "xl" }) {
  const { playing, word, spans, play } = useReadAlong(text);
  const emStart = emphasis ? text.toLowerCase().indexOf(emphasis.toLowerCase()) : -1;
  const emEnd = emStart >= 0 ? emStart + (emphasis?.length ?? 0) : -1;
  const parts: React.ReactNode[] = [];
  let pos = 0;
  spans.forEach(([a, b], k) => {
    if (a > pos) parts.push(<span key={`g${k}`}>{text.slice(pos, a)}</span>);
    const em = emStart >= 0 && a < emEnd && b > emStart;
    parts.push(
      <span key={k} className={cn("rounded-[4px] transition-colors duration-100", em && "font-semibold text-[var(--ef-accent-ink)]", word === k && "bg-[var(--ef-accent-soft)] text-[var(--ef-accent-ink)] shadow-[0_0_0_2px_var(--ef-accent-soft)]")}>
        {text.slice(a, b)}
      </span>,
    );
    pos = b;
  });
  if (pos < text.length) parts.push(<span key="end">{text.slice(pos)}</span>);
  return (
    <div className={cn("flex items-start justify-between gap-2", className)}>
      <p className={cn("ef-en", size === "xl" ? "text-[30px] font-semibold tracking-[-.02em]" : size === "lg" ? "text-[18px] leading-8" : "text-[16px] leading-7")} data-testid="listen-text">{parts}</p>
      <SpeakerPair playing={playing} onPlay={play} label={label} />
    </div>
  );
}
