/**
 * Marking engine. Pure functions, no browser APIs.
 *
 * Text answer rules (also listed in the README):
 *  1. Capitals, extra spaces, curly quotes, surrounding punctuation and commas inside numbers are ignored.
 *  2. A hyphen and a space are the same when words are compared, but a hyphenated word counts as ONE word.
 *  3. A leading "a", "an" or "the" is ignored in comparison but still counts towards the word limit.
 *  4. Number words and digits are the same ("fifteen" = "15", "third" = "3rd"). "9.30" = "9:30".
 *     Dates match in either order ("12 March" = "March 12th").
 *  5. British and American spellings from a fixed list are both accepted.
 *  6. More words than the limit is wrong, even when the right word is inside.
 *  7. Fuzzy matching never gives a mark. It only tells the student that they were close
 *     (one spelling slip, or singular/plural), because the real exam marks those wrong.
 */
import type {
  Drill,
  MarkStatus,
  Question,
  QuestionResult,
  SkillType,
} from "./types";

export type Answers = Record<string, string[]>;

const UNITS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7,
  eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19,
};
const TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70,
  eighty: 80, ninety: 90,
};
const ORDINALS: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7,
  eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13,
  fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17,
  eighteenth: 18, nineteenth: 19, twentieth: 20, thirtieth: 30,
};
const MONTHS = [
  "january", "february", "march", "april", "may", "june", "july", "august",
  "september", "october", "november", "december",
];

/** American form -> British form. */
const SPELLING_PAIRS: Record<string, string> = {
  color: "colour", colors: "colours", harbor: "harbour", harbors: "harbours",
  labor: "labour", neighbor: "neighbour", neighbors: "neighbours",
  neighborhood: "neighbourhood", behavior: "behaviour", flavor: "flavour",
  flavors: "flavours", center: "centre", centers: "centres", meter: "metre",
  meters: "metres", liter: "litre", liters: "litres", fiber: "fibre",
  fibers: "fibres", theater: "theatre", theaters: "theatres", gray: "grey",
  mold: "mould", plow: "plough", aluminum: "aluminium", jewelry: "jewellery",
  program: "programme", programs: "programmes", traveler: "traveller",
  travelers: "travellers", catalog: "catalogue", organization: "organisation",
  organizations: "organisations", fertilizer: "fertiliser",
  fertilizers: "fertilisers", tire: "tyre", tires: "tyres",
  check: "cheque", sulfur: "sulphur", vapor: "vapour", odor: "odour",
  kilometer: "kilometre", kilometers: "kilometres",
};

/** Words as the exam counts them: hyphenated words are one word. */
export function countAnswerWords(text: string): number {
  const t = text.trim();
  return t === "" ? 0 : t.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

const isNumeric = (w: string) => /^[£$€]?\d[\d,.:/]*(st|nd|rd|th|%|am|pm|cm|km|kg|m|g)?$/i.test(w);

function numberWordsToDigits(words: string[]): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < words.length) {
    const w = words[i];
    const next = words[i + 1];
    if (w in TENS) {
      let value = TENS[w];
      if (next !== undefined && next in UNITS && UNITS[next] > 0 && UNITS[next] < 10) {
        value += UNITS[next];
        i++;
      } else if (next !== undefined && next in ORDINALS && ORDINALS[next] < 10) {
        value += ORDINALS[next];
        i++;
      }
      out.push(String(value));
    } else if (w in UNITS) {
      out.push(String(UNITS[w]));
    } else if (w in ORDINALS) {
      out.push(String(ORDINALS[w]));
    } else {
      const ord = /^(\d+)(st|nd|rd|th)$/.exec(w);
      out.push(ord ? ord[1] : w);
    }
    i++;
  }
  // "3 hundred" / "2 thousand" / "4 million"
  const scales: Record<string, number> = { hundred: 100, thousand: 1000, million: 1_000_000 };
  const merged: string[] = [];
  for (const w of out) {
    const prev = merged[merged.length - 1];
    if (w in scales && prev !== undefined && /^\d+(\.\d+)?$/.test(prev)) {
      merged[merged.length - 1] = String(Number(prev) * scales[w]);
    } else merged.push(w);
  }
  return merged;
}

/** Comparison form of an answer. */
export function normaliseAnswer(raw: string): string {
  let t = raw
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2010-\u2015]/g, "-")
    .trim();
  t = t.replace(/(\d),(?=\d{3}\b)/g, "$1");
  t = t.replace(/\b(\d{1,2})\.(\d{2})(?=\s*(am|pm)\b)/g, "$1:$2");
  t = t.replace(/(\d)\s+(am|pm|%)(?=\s|$)/g, "$1$2");
  t = t.replace(/-/g, " ");
  t = t.replace(/[^\p{L}\p{M}\p{N}\s'.:/%£$€&+]/gu, " ");
  let words = t
    .split(/\s+/)
    .map((w) => w.replace(/^['.:/]+|['.:/]+$/g, ""))
    .filter(Boolean);
  if (words.length > 1 && ["a", "an", "the"].includes(words[0])) words = words.slice(1);
  words = words.map((w) => SPELLING_PAIRS[w] ?? w);
  words = numberWordsToDigits(words);
  // Dates: put "march 12" and "12 of march" into "12 march".
  const month = words.findIndex((w) => MONTHS.includes(w));
  if (month !== -1) {
    words = words.filter((w) => w !== "of" && w !== "the");
    const m = words.findIndex((w) => MONTHS.includes(w));
    const after = words[m + 1];
    if (after !== undefined && /^\d{1,2}$/.test(after) && !/^\d{1,2}$/.test(words[m - 1] ?? "")) {
      words.splice(m, 2, after, words[m]);
    }
  }
  return words.join(" ");
}

/** Edit distance where swapping two neighbouring letters counts as one slip. */
export function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function isPluralPair(a: string, b: string): boolean {
  const [s, l] = a.length < b.length ? [a, b] : [b, a];
  return l === `${s}s` || l === `${s}es` || (s.endsWith("y") && l === `${s.slice(0, -1)}ies`);
}

export interface TextRule {
  maxWords?: number;
  allowNumber?: boolean;
}

export function isOverLimit(given: string, rule: TextRule): boolean {
  if (rule.maxWords === undefined) return false;
  const words = given.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const numbers = words.filter(isNumeric).length;
  const counted = rule.allowNumber && numbers > 0 ? words.length - 1 : words.length;
  return counted > rule.maxWords;
}

export function markText(given: string, accepted: string[], rule: TextRule = {}): MarkStatus {
  const g = normaliseAnswer(given);
  if (g === "") return "blank";
  if (isOverLimit(given, rule)) return "over-limit";
  const forms = accepted.map(normaliseAnswer);
  if (forms.includes(g)) return "correct";
  if (forms.some((f) => isPluralPair(f, g))) return "near-plural";
  // A digit is never a "spelling slip": 14 is not nearly 15.
  const letters = (s: string) => !/\d/.test(s);
  if (letters(g) && forms.some((f) => letters(f) && f.length >= 4 && editDistance(f, g) <= (f.length >= 9 ? 2 : 1))) {
    return "near-spelling";
  }
  return "wrong";
}

export function markTfng(given: string | undefined, answer: string): MarkStatus {
  if (!given) return "blank";
  const map: Record<string, string> = { T: "TRUE", F: "FALSE", NG: "NOT GIVEN" };
  const g = given.trim().toUpperCase().replace(/\s+/g, " ");
  return (map[g] ?? g) === answer ? "correct" : "wrong";
}

/** Letter answers, one mark per correct letter. Choosing more letters than allowed scores zero. */
export function markLetters(given: string[], answer: string[]): { status: MarkStatus; marks: number } {
  const picked = [...new Set(given.map((g) => g.trim().toUpperCase()).filter(Boolean))];
  if (picked.length === 0) return { status: "blank", marks: 0 };
  if (picked.length > answer.length) return { status: "wrong", marks: 0 };
  const key = answer.map((a) => a.toUpperCase());
  const marks = picked.filter((p) => key.includes(p)).length;
  return { status: marks === key.length ? "correct" : "wrong", marks };
}

export type InputKind = "text" | "tfng" | "letters" | "list";

export function inputKind(drill: Drill): InputKind {
  if (drill.type === "tfng") return "tfng";
  if (drill.type === "multiple-choice" || drill.type === "l-multiple-choice") return "letters";
  if (drill.options && drill.options.length > 0) return "list";
  return "text";
}

export function maxMarks(q: Question): number {
  return q.choose ?? 1;
}

export function markQuestion(drill: Drill, q: Question, given: string[] = []): QuestionResult {
  const base = { questionId: q.id, given, maxMarks: maxMarks(q), trap: q.trap };
  switch (inputKind(drill)) {
    case "text": {
      const status = markText(given[0] ?? "", q.answer, drill);
      return { ...base, status, marks: status === "correct" ? 1 : 0 };
    }
    case "tfng": {
      const status = markTfng(given[0], q.answer[0]);
      return { ...base, status, marks: status === "correct" ? 1 : 0 };
    }
    default: {
      const { status, marks } = markLetters(given, q.answer);
      return { ...base, status, marks };
    }
  }
}

export interface DrillScore {
  type: SkillType;
  score: number;
  total: number;
  results: QuestionResult[];
}

export function markDrill(drill: Drill, answers: Answers): DrillScore {
  const results = drill.questions.map((q) => markQuestion(drill, q, answers[q.id]));
  return {
    type: drill.type,
    score: results.reduce((s, r) => s + r.marks, 0),
    total: results.reduce((s, r) => s + r.maxMarks, 0),
    results,
  };
}

export const STATUS_TEXT: Record<MarkStatus, string> = {
  correct: "Correct",
  wrong: "Not correct",
  blank: "No answer",
  "near-spelling": "Very close: check the spelling",
  "near-plural": "Very close: singular or plural",
  "over-limit": "Too many words",
};

/** The trap to log for a lost mark. Spelling, plural and length slips are more exact than the question's own trap. */
export function trapFor(r: QuestionResult): QuestionResult["trap"] | null {
  if (r.marks === r.maxMarks) return null;
  if (r.status === "near-spelling") return "spelling";
  if (r.status === "near-plural") return "singular-plural";
  if (r.status === "over-limit") return "word-limit";
  return r.trap;
}
