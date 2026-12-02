/**
 * Common forms of a headword for the word-study panel: verb forms (incl. irregulars), noun plurals, adjective
 * comparison and -ly. Rule-based with irregular tables; multi-word headwords inflect their first word
 * ("take off" → took off, taken off, taking off).
 */
import type { VocabEntry } from "../content/vocab/types";

const IRREGULAR_VERBS: Record<string, [string, string]> = {
  arise: ["arose", "arisen"], awake: ["awoke", "awoken"], be: ["was/were", "been"], bear: ["bore", "borne"], beat: ["beat", "beaten"],
  become: ["became", "become"], begin: ["began", "begun"], bend: ["bent", "bent"], bet: ["bet", "bet"], bind: ["bound", "bound"],
  bite: ["bit", "bitten"], bleed: ["bled", "bled"], blow: ["blew", "blown"], break: ["broke", "broken"], breed: ["bred", "bred"],
  bring: ["brought", "brought"], broadcast: ["broadcast", "broadcast"], build: ["built", "built"], burn: ["burned", "burned"], burst: ["burst", "burst"],
  buy: ["bought", "bought"], catch: ["caught", "caught"], choose: ["chose", "chosen"], cling: ["clung", "clung"], come: ["came", "come"],
  cost: ["cost", "cost"], creep: ["crept", "crept"], cut: ["cut", "cut"], deal: ["dealt", "dealt"], dig: ["dug", "dug"],
  do: ["did", "done"], draw: ["drew", "drawn"], dream: ["dreamed", "dreamed"], drink: ["drank", "drunk"], drive: ["drove", "driven"],
  eat: ["ate", "eaten"], fall: ["fell", "fallen"], feed: ["fed", "fed"], feel: ["felt", "felt"], fight: ["fought", "fought"],
  find: ["found", "found"], flee: ["fled", "fled"], fling: ["flung", "flung"], fly: ["flew", "flown"], forbid: ["forbade", "forbidden"],
  forecast: ["forecast", "forecast"], forget: ["forgot", "forgotten"], forgive: ["forgave", "forgiven"], freeze: ["froze", "frozen"], get: ["got", "gotten"],
  give: ["gave", "given"], go: ["went", "gone"], grind: ["ground", "ground"], grow: ["grew", "grown"], hang: ["hung", "hung"],
  have: ["had", "had"], hear: ["heard", "heard"], hide: ["hid", "hidden"], hit: ["hit", "hit"], hold: ["held", "held"],
  hurt: ["hurt", "hurt"], keep: ["kept", "kept"], kneel: ["knelt", "knelt"], know: ["knew", "known"], lay: ["laid", "laid"],
  lead: ["led", "led"], lean: ["leaned", "leaned"], leap: ["leapt", "leapt"], learn: ["learned", "learned"], leave: ["left", "left"],
  lend: ["lent", "lent"], let: ["let", "let"], lie: ["lay", "lain"], light: ["lit", "lit"], lose: ["lost", "lost"],
  make: ["made", "made"], mean: ["meant", "meant"], meet: ["met", "met"], mislead: ["misled", "misled"], mistake: ["mistook", "mistaken"],
  misunderstand: ["misunderstood", "misunderstood"], offset: ["offset", "offset"], overcome: ["overcame", "overcome"], overhear: ["overheard", "overheard"],
  oversee: ["oversaw", "overseen"], overtake: ["overtook", "overtaken"], overthrow: ["overthrew", "overthrown"], pay: ["paid", "paid"], prove: ["proved", "proven"],
  put: ["put", "put"], quit: ["quit", "quit"], read: ["read", "read"], rebuild: ["rebuilt", "rebuilt"], redo: ["redid", "redone"],
  rethink: ["rethought", "rethought"], rewrite: ["rewrote", "rewritten"], rid: ["rid", "rid"], ride: ["rode", "ridden"], ring: ["rang", "rung"],
  rise: ["rose", "risen"], run: ["ran", "run"], saw: ["sawed", "sawn"], say: ["said", "said"], see: ["saw", "seen"],
  seek: ["sought", "sought"], sell: ["sold", "sold"], send: ["sent", "sent"], set: ["set", "set"], sew: ["sewed", "sewn"],
  shake: ["shook", "shaken"], shed: ["shed", "shed"], shine: ["shone", "shone"], shoot: ["shot", "shot"], show: ["showed", "shown"],
  shrink: ["shrank", "shrunk"], shut: ["shut", "shut"], sing: ["sang", "sung"], sink: ["sank", "sunk"], sit: ["sat", "sat"],
  sleep: ["slept", "slept"], slide: ["slid", "slid"], sling: ["slung", "slung"], slit: ["slit", "slit"], speak: ["spoke", "spoken"],
  speed: ["sped", "sped"], spend: ["spent", "spent"], spill: ["spilled", "spilled"], spin: ["spun", "spun"], spit: ["spat", "spat"],
  split: ["split", "split"], spread: ["spread", "spread"], spring: ["sprang", "sprung"], stand: ["stood", "stood"], steal: ["stole", "stolen"],
  stick: ["stuck", "stuck"], sting: ["stung", "stung"], stink: ["stank", "stunk"], strike: ["struck", "struck"], string: ["strung", "strung"],
  strive: ["strove", "striven"], swear: ["swore", "sworn"], sweep: ["swept", "swept"], swell: ["swelled", "swollen"], swim: ["swam", "swum"],
  swing: ["swung", "swung"], take: ["took", "taken"], teach: ["taught", "taught"], tear: ["tore", "torn"], tell: ["told", "told"],
  think: ["thought", "thought"], throw: ["threw", "thrown"], thrust: ["thrust", "thrust"], tread: ["trod", "trodden"], undergo: ["underwent", "undergone"],
  understand: ["understood", "understood"], undertake: ["undertook", "undertaken"], undo: ["undid", "undone"], upset: ["upset", "upset"], wake: ["woke", "woken"],
  wear: ["wore", "worn"], weave: ["wove", "woven"], weep: ["wept", "wept"], wet: ["wet", "wet"], win: ["won", "won"],
  wind: ["wound", "wound"], withdraw: ["withdrew", "withdrawn"], withhold: ["withheld", "withheld"], withstand: ["withstood", "withstood"], wring: ["wrung", "wrung"],
  write: ["wrote", "written"], outdo: ["outdid", "outdone"], outgrow: ["outgrew", "outgrown"], foresee: ["foresaw", "foreseen"], uphold: ["upheld", "upheld"],
};

const IRREGULAR_PLURALS: Record<string, string> = {
  child: "children", man: "men", woman: "women", person: "people", tooth: "teeth", foot: "feet", mouse: "mice", goose: "geese",
  ox: "oxen", crisis: "crises", analysis: "analyses", thesis: "theses", hypothesis: "hypotheses", diagnosis: "diagnoses", basis: "bases",
  criterion: "criteria", phenomenon: "phenomena", datum: "data", medium: "media", bacterium: "bacteria", curriculum: "curricula",
  cactus: "cacti", fungus: "fungi", nucleus: "nuclei", radius: "radii", stimulus: "stimuli", syllabus: "syllabi", appendix: "appendices",
  index: "indices", matrix: "matrices", vertex: "vertices", axis: "axes", knife: "knives", wife: "wives", life: "lives", leaf: "leaves",
  half: "halves", shelf: "shelves", wolf: "wolves", thief: "thieves", calf: "calves", loaf: "loaves", self: "selves", sheep: "sheep",
  deer: "deer", fish: "fish", species: "species", series: "series", aircraft: "aircraft", potato: "potatoes", tomato: "tomatoes",
  hero: "heroes", echo: "echoes", veto: "vetoes",
};

const IRREGULAR_ADJ: Record<string, [string, string]> = {
  good: ["better", "best"], bad: ["worse", "worst"], far: ["farther", "farthest"], little: ["less", "least"], many: ["more", "most"], much: ["more", "most"],
};

const VOWEL = /[aeiou]/;
/** CVC words with stress on the last syllable double the consonant (stop → stopped); a short list covers long words. */
const DOUBLE_LONG = new Set(["admit", "commit", "omit", "permit", "submit", "transmit", "occur", "prefer", "refer", "regret", "control", "patrol", "compel", "expel", "propel", "begin", "forget", "upset", "equip"]);
function doubles(w: string): boolean {
  if (DOUBLE_LONG.has(w)) return true;
  if (w.length > 4 || !/[^aeiou][aeiou][^aeiouwxy]$/.test(w)) return false;
  return (w.match(/[aeiou]+/g) ?? []).length === 1;
}

function third(w: string): string {
  if (/(s|sh|ch|x|z|o)$/.test(w)) return `${w}es`;
  if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ies`;
  return `${w}s`;
}
function past(w: string): string {
  if (w.endsWith("e")) return `${w}d`;
  if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ied`;
  if (doubles(w)) return `${w}${w.at(-1)}ed`;
  return `${w}ed`;
}
function ing(w: string): string {
  if (w === "be" || w === "see" || w === "flee" || w === "agree") return `${w}ing`;
  if (w.endsWith("ie")) return `${w.slice(0, -2)}ying`;
  if (/[^e]e$/.test(w)) return `${w.slice(0, -1)}ing`;
  if (doubles(w)) return `${w}${w.at(-1)}ing`;
  return `${w}ing`;
}
function plural(w: string): string {
  if (IRREGULAR_PLURALS[w]) return IRREGULAR_PLURALS[w];
  if (/(s|sh|ch|x|z)$/.test(w)) return `${w}es`;
  if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ies`;
  return `${w}s`;
}
function comparison(w: string): [string, string] | null {
  if (IRREGULAR_ADJ[w]) return IRREGULAR_ADJ[w];
  const syll = (w.match(/[aeiouy]+/g) ?? []).length;
  if (syll === 1 || (syll === 2 && /y$/.test(w))) {
    if (/[^aeiou]y$/.test(w)) return [`${w.slice(0, -1)}ier`, `${w.slice(0, -1)}iest`];
    if (w.endsWith("e")) return [`${w}r`, `${w}st`];
    if (doubles(w)) return [`${w}${w.at(-1)}er`, `${w}${w.at(-1)}est`];
    return [`${w}er`, `${w}est`];
  }
  return [`more ${w}`, `most ${w}`];
}
const ONE_SYLL_LY = new Set(["quick", "slow", "loud", "soft", "bad", "sad", "glad", "kind", "warm", "clear", "brief", "calm", "safe", "rough", "strong", "weak", "tight", "loose", "firm", "plain", "proud", "rare", "sharp", "smooth", "steep", "strict", "sure", "true", "vague", "wise", "fair", "free", "full", "open", "deep", "broad", "close", "harsh", "neat", "nice", "poor", "quiet", "rude", "short", "sweet", "wide", "brave", "bright", "cheap", "dear", "dull", "eager", "fierce", "fresh", "grave", "keen", "mere", "mild", "near", "prompt", "pure", "rapid", "slight", "swift", "tense", "whole"]);
function adverb(w: string): string | null {
  if (/ly$/.test(w) || /(ed|ing)$/.test(w) && w.length < 6) return null;
  if ((w.match(/[aeiouy]+/g) ?? []).length < 2 && !ONE_SYLL_LY.has(w)) return null;
  if (w === "true") return "truly";
  if (w === "whole") return "wholly";
  if (w === "full") return "fully";
  if (/le$/.test(w)) return `${w.slice(0, -1)}y`;
  if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ily`;
  if (/ic$/.test(w)) return `${w}ally`;
  return `${w}ly`;
}

export interface WordForm {
  label: string;
  form: string;
}

/** The forms worth knowing for this headword, by part of speech; the form used in the example is marked by the UI. */
export function wordForms(entry: Pick<VocabEntry, "w" | "pos">): WordForm[] {
  const raw = entry.w.trim();
  if (/[A-Z]{2,}/.test(raw) || /[.?!]$/.test(raw) || raw.split(" ").length > 3) return [];
  const [head, ...rest] = raw.toLowerCase().split(" ");
  const tail = rest.length ? ` ${rest.join(" ")}` : "";
  const out: WordForm[] = [];
  const pos = entry.pos;
  if (/(^|\/ )v\.|phr\.v\./.test(pos) && head.length > 1) {
    const irr = IRREGULAR_VERBS[head];
    out.push(
      { label: "원형", form: head + tail },
      { label: "3인칭 -s", form: (head === "be" ? "is" : head === "have" ? "has" : third(head)) + tail },
      { label: "과거", form: (irr ? irr[0] : past(head)) + tail },
      { label: "과거분사", form: (irr ? irr[1] : past(head)) + tail },
      { label: "-ing", form: ing(head) + tail },
    );
  }
  if (/(^|\/ )n\./.test(pos) && !tail && !out.length) {
    out.push({ label: "단수", form: head }, { label: "복수", form: plural(head) });
  }
  if (/(^|\/ )adj\./.test(pos) && !tail) {
    const c = comparison(head);
    if (c) out.push({ label: "비교급", form: c[0] }, { label: "최상급", form: c[1] });
    const a = adverb(head);
    if (a) out.push({ label: "부사 -ly", form: a });
  }
  return out;
}

/** Other examples in the book that use this word (any listed form), for "how it is used". */
export function otherExamples<T extends Pick<VocabEntry, "id" | "w" | "ex" | "exKo">>(entry: Pick<VocabEntry, "id" | "w" | "pos" | "f">, book: T[], limit = 3): T[] {
  const forms = new Set([entry.w.toLowerCase(), ...(entry.f ? [entry.f.toLowerCase()] : []), ...wordForms(entry).map((f) => f.form.toLowerCase()).filter((f) => !f.includes("/"))]);
  const res = [...forms].filter((f) => f.length >= 3).map((f) => new RegExp(`(^|[^a-z])${f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "i"));
  const out: T[] = [];
  for (const e of book) {
    if (e.id === entry.id) continue;
    if (res.some((r) => r.test(e.ex))) {
      out.push(e);
      if (out.length >= limit) break;
    }
  }
  return out;
}
