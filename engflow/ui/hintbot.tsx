"use client";
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn, useReduced } from "./kit";

export type BotMood = "idle" | "think" | "happy" | "sad";

/**
 * "플로": a small 3D-shaded robot that lives beside the word card. Click it (or press ↑) for a hint; it cheers on a
 * right answer and droops on a miss. Pure SVG + motion — no assets, works offline in the artifact.
 */
export function HintBot({ mood, onClick, hintsLeft, size = 72, className, still }: { mood: BotMood; onClick: () => void; hintsLeft: number; size?: number; className?: string; still?: boolean }) {
  const reduced = useReduced();
  const [blink, setBlink] = React.useState(false);
  React.useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 130);
    }, 3200);
    return () => clearInterval(t);
  }, [reduced]);

  const body = reduced
    ? {}
    : mood === "happy"
      ? { y: [0, -14, 0, -6, 0], rotate: [0, -6, 6, 0], transition: { duration: 0.7 } }
      : mood === "sad"
        ? { y: 4, rotate: -8, transition: { type: "spring" as const, stiffness: 200, damping: 12 } }
        : mood === "think"
          ? { y: [0, -3, 0], rotate: 6, transition: { duration: 0.5 } }
          : still
            ? { y: 0, rotate: 0 }
            : { y: [0, -5, 0], rotate: 0, transition: { duration: 2.6, repeat: Infinity, ease: "easeInOut" as const } };

  const eyes =
    mood === "happy" ? (
      <>
        <path d="M31 47 q5 -7 10 0" stroke="#7df9ff" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M55 47 q5 -7 10 0" stroke="#7df9ff" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      </>
    ) : mood === "sad" ? (
      <>
        <path d="M31 46 q5 5 10 0" stroke="#7df9ff" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M55 46 q5 5 10 0" stroke="#7df9ff" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <ellipse cx="36" cy={mood === "think" ? 43 : 46} rx="5" ry={blink ? 0.8 : 6} fill="#7df9ff" />
        <ellipse cx="60" cy={mood === "think" ? 43 : 46} rx="5" ry={blink ? 0.8 : 6} fill="#7df9ff" />
        <circle cx="38" cy={mood === "think" ? 40 : 43} r="1.6" fill="#fff" opacity={blink ? 0 : 0.9} />
        <circle cx="62" cy={mood === "think" ? 40 : 43} r="1.6" fill="#fff" opacity={blink ? 0 : 0.9} />
      </>
    );

  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn("dd-focus group relative shrink-0 rounded-full", className)}
      style={{ width: size, height: size }}
      aria-label={hintsLeft ? `힌트 보기 (남은 힌트 ${hintsLeft}개, 단축키 ↑)` : "힌트를 모두 봤어요"}
      data-testid="hint-bot"
    >
      <motion.svg viewBox="0 0 96 96" width={size} height={size} animate={body} className="overflow-visible drop-shadow-[0_10px_14px_rgba(91,76,245,.35)]">
        <defs>
          <radialGradient id="hb-head" cx="35%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#b9a8ff" />
            <stop offset="45%" stopColor="#7c5cff" />
            <stop offset="100%" stopColor="#4130c9" />
          </radialGradient>
          <linearGradient id="hb-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d1846" />
            <stop offset="100%" stopColor="#0d0b24" />
          </linearGradient>
          <radialGradient id="hb-ball" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fff6b0" />
            <stop offset="100%" stopColor={mood === "sad" ? "#9aa0b4" : "#ffb020"} />
          </radialGradient>
        </defs>
        {/* antenna */}
        <line x1="48" y1="20" x2="48" y2="9" stroke="#5b4cf5" strokeWidth="3" strokeLinecap="round" />
        <motion.circle cx="48" cy="8" r="5.5" fill="url(#hb-ball)" animate={reduced || mood !== "think" ? {} : { scale: [1, 1.35, 1] }} transition={{ duration: 0.6, repeat: Infinity }} />
        {/* ears */}
        <rect x="8" y="40" width="9" height="18" rx="4.5" fill="#4a3bdc" />
        <rect x="79" y="40" width="9" height="18" rx="4.5" fill="#4a3bdc" />
        {/* head */}
        <rect x="14" y="19" width="68" height="60" rx="26" fill="url(#hb-head)" />
        <ellipse cx="34" cy="28" rx="14" ry="6" fill="#fff" opacity=".28" />
        {/* face screen */}
        <rect x="22" y="31" width="52" height="34" rx="16" fill="url(#hb-face)" />
        {eyes}
        {/* cheeks */}
        {mood === "happy" ? (
          <>
            <circle cx="28" cy="58" r="3.4" fill="#ff7ab6" opacity=".7" />
            <circle cx="68" cy="58" r="3.4" fill="#ff7ab6" opacity=".7" />
          </>
        ) : null}
        <path d={mood === "sad" ? "M42 60 q6 -4 12 0" : "M42 57 q6 5 12 0"} stroke="#7df9ff" strokeWidth="2.6" fill="none" strokeLinecap="round" opacity=".9" />
      </motion.svg>
      {hintsLeft ? (
        <span className="ef-num absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[var(--ef-act-review)] text-[11px] font-bold text-white shadow ring-2 ring-[var(--surface-strong)]">{hintsLeft}</span>
      ) : null}
      <AnimatePresence>
        {mood === "happy" && !reduced ? (
          <motion.span key="spark" className="pointer-events-none absolute inset-0" initial={{ opacity: 1 }} animate={{ opacity: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <motion.span
                key={k}
                className="absolute left-1/2 top-1/2 size-1.5 rounded-full"
                style={{ background: ["#ffb020", "#7df9ff", "#ff7ab6", "#8a5cff", "#30d158", "#ffb020"][k] }}
                initial={{ x: 0, y: 0, scale: 1 }}
                animate={{ x: Math.cos((k / 6) * Math.PI * 2) * 46, y: Math.sin((k / 6) * Math.PI * 2) * 46, scale: 0.4 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            ))}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </button>
  );
}

/** The bot's speech bubble (hint text, cheers). */
export function BotBubble({ children, tone = "neutral", ...rest }: { children: React.ReactNode; tone?: "neutral" | "ok" | "bad"; "data-hint"?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={cn(
        "relative rounded-2xl px-3.5 py-2.5 text-[14px] shadow-sm",
        tone === "ok" ? "bg-[var(--ef-ok-soft)] text-[var(--ef-ok)]" : tone === "bad" ? "bg-[var(--ef-bad-soft)] text-[var(--ef-bad)]" : "bg-[var(--ef-brand-soft)] text-[var(--foreground)]",
      )}
      role="status"
      data-hint={rest["data-hint"] ? "" : undefined}
    >
      {children}
    </motion.div>
  );
}
