"use client";
import * as React from "react";
import { ArrowRight, BookA, Layers, MessagesSquare, PenLine, RotateCcw, TriangleAlert } from "lucide-react";
import { recommendations, weakAreas, type Recommendation } from "../core/recommend";
import { TALK_TOPICS } from "../core/freetalk";
import { PATTERN_GROUP_KO } from "../content/patterns";
import { VOCAB } from "../content/vocab";
import { useApp } from "./store";
import { useNav } from "./app";
import { patternFocus } from "./patterns";
import { Card, Eyebrow, Pressable, RevealGroup, RevealItem, Tag } from "./kit";

const ICON: Record<Recommendation["kind"], React.ElementType> = {
  pattern: Layers, lesson: PenLine, vocabReview: RotateCcw, vocabLeech: TriangleAlert, vocabNew: BookA, talk: MessagesSquare,
};

function title(r: Recommendation): string {
  switch (r.kind) {
    case "pattern": return `문장 패턴 · ${PATTERN_GROUP_KO[r.group].title}`;
    case "lesson": return `문장 ${r.n}개 작문`;
    case "vocabReview": return `단어 복습 ${r.n}개`;
    case "vocabLeech": return `자주 틀리는 단어 ${r.n}개`;
    case "vocabNew": return `새 단어 ${r.n}개`;
    case "talk": return "자유 대화 한 번";
  }
}

/**
 * Today's recommendations from the learner's own record: the pattern group behind the most frequent mistakes, the
 * daily sentence goal, word reviews and frequently missed words first, today's new words, and talk when it has lapsed.
 */
export function RecommendCard({ onLesson }: { onLesson: () => void }) {
  const app = useApp();
  const nav = useNav();
  const now = app.now();
  const recs = React.useMemo(() => recommendations(app.state, VOCAB, now), [app.state, now]);
  const weak = React.useMemo(() => weakAreas(app.state, now).slice(0, 3), [app.state, now]);
  if (!recs.length) return null;
  const go = (r: Recommendation) => {
    if (r.kind === "pattern") {
      patternFocus.group = r.group;
      nav.go("learn");
    } else if (r.kind === "lesson") onLesson();
    else if (r.kind === "talk") nav.startTalk(TALK_TOPICS[0].id);
    else nav.go("vocab");
  };
  return (
    <Card className="p-4 md:p-5" data-testid="recommend">
      <Eyebrow>오늘의 추천 · 내 기록에서</Eyebrow>
      {weak.length ? (
        <p className="ef-ko mt-1.5 text-[13px] text-[var(--ef-ink-2)]">
          최근 2주에 자주 틀린 것: {weak.map((w) => `${w.labelKo} ${w.count}회`).join(" · ")}
        </p>
      ) : null}
      <RevealGroup as="ol" className="mt-3 grid gap-2 sm:grid-cols-2">
        {recs.map((r, i) => {
          const Icon = ICON[r.kind];
          return (
            <RevealItem as="li" key={`${r.kind}-${i}`}>
              <Pressable onClick={() => go(r)} className="flex w-full items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--ef-accent-soft)] text-[var(--ef-accent-ink)]"><Icon className="size-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-[14px] font-semibold">{i === 0 ? <Tag tone="accent">먼저</Tag> : null}{title(r)}</span>
                  <span className="ef-ko block truncate text-[12px] text-[var(--muted)]">{r.reasonKo}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-[var(--muted)]" />
              </Pressable>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </Card>
  );
}
