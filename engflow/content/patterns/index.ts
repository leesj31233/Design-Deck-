import type { SentencePattern } from "./types";
import { PATTERNS_TO } from "./data/to";
import { PATTERNS_PREP } from "./data/prep";
import { PATTERNS_ARTICLE } from "./data/article";
import { PATTERNS_TENSE } from "./data/tense";
import { PATTERNS_CLAUSE } from "./data/clause";
import { PATTERNS_VERB } from "./data/verb";
import { PATTERNS_FLOW } from "./data/flow";

export * from "./types";
export const PATTERNS: SentencePattern[] = [...PATTERNS_TO, ...PATTERNS_PREP, ...PATTERNS_ARTICLE, ...PATTERNS_TENSE, ...PATTERNS_CLAUSE, ...PATTERNS_VERB, ...PATTERNS_FLOW];
export const PATTERN_BY_ID: Record<string, SentencePattern> = Object.fromEntries(PATTERNS.map((p) => [p.id, p]));
