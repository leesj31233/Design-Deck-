/**
 * Vocabulary entries (the word book). One entry = one word or chunk with one easy example sentence.
 *
 * `order` is the Korean meaning of the example in ENGLISH word order, one chunk per breath group, so the learner
 * sees how the English sentence is built ("I arrived at the airport early." → 나는 / 도착했다 / [공항]에 / 일찍).
 * Exactly one chunk carries the target word's meaning in square brackets; quizzes blank it out: 나는 / 도착했다 / ( )에 / 일찍.
 */
export type VocabSet =
  | "bigvoca" // Core BIG VOCA 4000 (frequency order)
  | "daily" // everyday-life essentials not in BIG VOCA (home, food, travel, body, shopping, city…)
  | "emotion" // feelings, moods, reactions and personality, as finely as Korean expresses them
  | "business" // office, meetings, sales, finance, HR
  | "engineering" // process / chemical / mechanical engineering
  | "math"
  | "science"
  | "phrasal" // phrasal verbs (take off, put off, run out of…)
  | "expression"; // everyday chunks, set phrases and abbreviations (ASAP, It's up to you, No worries)

export interface VocabEntry {
  /** Stable id: set prefix + number, e.g. "bv0001", "dl0042", "pv0007". */
  id: string;
  /** Headword or chunk exactly as learned: "airport", "take off", "ASAP", "It's up to you". */
  w: string;
  /** Part of speech: n. v. adj. adv. prep. conj. pron. det. num. phr.v. expr. abbr. */
  pos: string;
  /** Short Korean meaning(s), most common first: "공항", "이륙하다; (옷을) 벗다". */
  ko: string;
  /** One easy example sentence (≤ 16 words) that contains the word. */
  ex: string;
  /** The exact form of the word as it appears in `ex` when it differs from `w` ("arrived", "took off", "children"). */
  f?: string;
  /** Natural Korean translation of `ex`. */
  exKo: string;
  /** Korean chunks of `ex` in English word order; exactly one chunk has the target's meaning in [ ]. */
  order: string[];
  set: VocabSet;
  /** Position within its set (BIG VOCA: frequency rank). */
  rank: number;
  /** Topic inside a set: "travel", "kitchen", "meetings", "geometry"… */
  tag?: string;
  /** Optional one-line Korean usage note (nuance, confusable word, collocation). */
  note?: string;
}

export const SET_PREFIX: Record<VocabSet, string> = {
  bigvoca: "bv", daily: "dl", emotion: "em", business: "bz", engineering: "en", math: "ma", science: "sc", phrasal: "pv", expression: "xp",
};

export const SET_LABEL_KO: Record<VocabSet, string> = {
  bigvoca: "BIG VOCA 4000", daily: "일상 필수", emotion: "감정·기분·성격", business: "비즈니스", engineering: "엔지니어링", math: "수학", science: "과학", phrasal: "구동사", expression: "생활 표현·약어",
};
