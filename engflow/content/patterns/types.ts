/**
 * Sentence patterns: the building blocks a learner needs to make sentences smoothly — every use of "to", of/for/with,
 * a/an/the, tenses (have been…), when/while/before clauses, verbs like take/get/make, and linking long thoughts the
 * way a Korean speaker strings clauses with commas.
 *
 * A pattern card teaches one pattern with examples that go from short to long; each example shows its Korean and the
 * Korean in English word order, with the pattern's part in [ ]. Practice items are ordinary bank questions whose
 * `pattern` field names the pattern, so they are graded like every other question.
 */
export type PatternGroup =
  | "to" // to 끝판왕: direction, purpose, after verbs/adjectives/nouns, to vs -ing, look forward to -ing…
  | "prep" // of, for, with, about, at/in/on (time and place), by/until, from…to
  | "article" // a / an / the / no article, some/any, countable vs uncountable
  | "tense" // present, past, will / be going to, progressive, have been / have p.p., used to
  | "clause" // when, while, before/after, until, as soon as, if, unless, because, although
  | "verb" // take, get, make, have, keep, let, help…: their sentence frames
  | "flow"; // long connected sentences: and/so/but, which, -ing, so that; when to split

export const PATTERN_GROUP_KO: Record<PatternGroup, { title: string; blurb: string }> = {
  to: { title: "to 끝판왕", blurb: "방향·목적·동사 뒤·형용사 뒤·명사 뒤, to + 동사원형과 전치사 to의 구분까지" },
  prep: { title: "of · for · with · at/in/on", blurb: "작은 전치사로 관계를 정확하게 잇기" },
  article: { title: "a · an · the · 관사 없음", blurb: "처음 말할 때, 서로 아는 것, 셀 수 없는 것" },
  tense: { title: "시제 (have been 포함)", blurb: "지금까지 계속 · 경험 · 막 끝난 일 · 예정" },
  clause: { title: "~할 때 · ~하면 · ~해서", blurb: "when, while, before, until, if, because로 두 생각 잇기" },
  verb: { title: "take · get · make · have", blurb: "자주 쓰는 동사의 문장 틀" },
  flow: { title: "길게 이어 말하기", blurb: "콤마로 길게 잇는 한국어 말투를 자연스러운 영어 구어체로" },
};

export interface PatternExample {
  en: string;
  ko: string;
  /** Korean in English word order; the chunk carrying the pattern is in [ ]. */
  order: string[];
  /** Optional one-line Korean note on this example (why this form). */
  note?: string;
}

export interface SentencePattern {
  id: string;
  group: PatternGroup;
  /** Korean title: "to + 동사원형: ~하려고 (목적)". */
  title: string;
  /** The frame: "주어 + 동사 … + to + 동사원형". */
  formula: string;
  /** 2–4 Korean sentences: what it means, when to use it, how it differs from the Korean way of saying it. */
  explainKo: string;
  /** 6–10 examples, short to long, everyday and work. */
  examples: PatternExample[];
  /** Typical Korean-speaker mistakes with this pattern. */
  mistakes: { wrong: string; right: string; ko: string }[];
  /** Order within its group (1 = learn first). */
  rank: number;
}
