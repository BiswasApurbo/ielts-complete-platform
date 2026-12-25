/** Score analytics. Pure functions over the saved attempts. */
import { trapFor } from "./marking";
import { ALL_TYPES, moduleOf } from "./labels";
import type { Attempt, ModuleId, SkillType, TrapId } from "./types";

/** Reading a transcript instead of listening is good study, but it is not a listening score. */
export const countsForScores = (a: Attempt) => a.withoutAudio !== true && a.total > 0;

export interface Totals {
  attempts: number;
  score: number;
  total: number;
  accuracy: number | null;
}

export function sumAttempts(attempts: Attempt[]): Totals {
  const used = attempts.filter(countsForScores);
  const score = used.reduce((s, a) => s + a.score, 0);
  const total = used.reduce((s, a) => s + a.total, 0);
  return { attempts: used.length, score, total, accuracy: total ? score / total : null };
}

export function byModule(attempts: Attempt[]): Record<ModuleId, Totals> {
  const pick = (m: ModuleId) => sumAttempts(attempts.filter((a) => a.module === m));
  return { reading: pick("reading"), listening: pick("listening"), writing: pick("writing"), speaking: pick("speaking") };
}

export type Level = "new" | "weak" | "building" | "strong";

export interface TypeSkill {
  type: SkillType;
  module: ModuleId;
  attempts: number;
  /** Marks answered in total. */
  evidence: number;
  /** Recent work counts more. Null until there is any work. */
  mastery: number | null;
  level: Level;
  lastAt: number | null;
}

/** Marks needed before a type can be called weak or strong. */
export const MIN_EVIDENCE = 4;
export const WEAK_BELOW = 0.6;
export const STRONG_FROM = 0.8;
const DECAY = 0.7;
const PRIOR_WEIGHT = 2;
const PRIOR = 0.6;

/**
 * Recency-weighted accuracy: the newest attempt counts fully, each older one counts 0.7 of the
 * next. Two "imaginary" marks at 60% stop one lucky or unlucky question from deciding the result.
 */
export function typeSkill(type: SkillType, attempts: Attempt[]): TypeSkill {
  const mine = attempts
    .filter((a) => a.type === type && countsForScores(a))
    .sort((a, b) => b.finishedAt - a.finishedAt);
  let got = PRIOR * PRIOR_WEIGHT;
  let max = PRIOR_WEIGHT;
  mine.forEach((a, i) => {
    const w = DECAY ** i;
    got += a.score * w;
    max += a.total * w;
  });
  const evidence = mine.reduce((s, a) => s + a.total, 0);
  const mastery = mine.length ? got / max : null;
  const level: Level =
    mastery === null || evidence < MIN_EVIDENCE
      ? "new"
      : mastery < WEAK_BELOW
        ? "weak"
        : mastery < STRONG_FROM
          ? "building"
          : "strong";
  return { type, module: moduleOf(type), attempts: mine.length, evidence, mastery, level, lastAt: mine[0]?.finishedAt ?? null };
}

export function allSkills(attempts: Attempt[], modules?: ModuleId[]): TypeSkill[] {
  return ALL_TYPES.filter((t) => !modules || modules.includes(moduleOf(t))).map((t) => typeSkill(t, attempts));
}

/** Types with enough evidence, weakest first. Self-checked work is excluded unless asked for. */
export function weakestTypes(
  attempts: Attempt[],
  opts: { modules?: ModuleId[]; limit?: number; includeSelf?: boolean } = {},
): TypeSkill[] {
  return allSkills(attempts, opts.modules)
    .filter((s) => opts.includeSelf || s.module === "reading" || s.module === "listening")
    .filter((s) => s.level !== "new" && s.mastery !== null && s.mastery < STRONG_FROM)
    .sort((a, b) => a.mastery! - b.mastery! || b.evidence - a.evidence || a.type.localeCompare(b.type))
    .slice(0, opts.limit ?? 5);
}

export interface TrapCount {
  trap: TrapId;
  count: number;
  types: SkillType[];
}

/** How often each trap cost marks. */
export function trapCounts(attempts: Attempt[]): TrapCount[] {
  const map = new Map<TrapId, { count: number; types: Set<SkillType> }>();
  for (const a of attempts) {
    for (const r of a.results ?? []) {
      if (r.status === "blank") continue;
      const trap = trapFor(r);
      if (!trap) continue;
      const e = map.get(trap) ?? { count: 0, types: new Set<SkillType>() };
      e.count++;
      e.types.add(a.type);
      map.set(trap, e);
    }
  }
  return [...map]
    .map(([trap, e]) => ({ trap, count: e.count, types: [...e.types] }))
    .sort((a, b) => b.count - a.count || a.trap.localeCompare(b.trap));
}

export interface ScorePoint {
  at: number;
  percent: number;
  score: number;
  total: number;
  itemId: string;
}

export function scoreSeries(attempts: Attempt[], keep: (a: Attempt) => boolean): ScorePoint[] {
  return attempts
    .filter((a) => countsForScores(a) && keep(a))
    .sort((a, b) => a.finishedAt - b.finishedAt)
    .map((a) => ({ at: a.finishedAt, percent: Math.round((a.score / a.total) * 100), score: a.score, total: a.total, itemId: a.itemId }));
}

/** Questions whose LATEST answer is still wrong: the mistake notebook. */
export function openMistakes(attempts: Attempt[]) {
  const latest = new Map<string, { attempt: Attempt; index: number }>();
  for (const attempt of [...attempts].sort((a, b) => a.finishedAt - b.finishedAt)) {
    attempt.results?.forEach((r, index) => latest.set(r.questionId, { attempt, index }));
  }
  return [...latest.values()]
    .filter(({ attempt, index }) => attempt.results![index].marks < attempt.results![index].maxMarks)
    .map(({ attempt, index }) => ({ attempt, result: attempt.results![index] }))
    .sort((a, b) => b.attempt.finishedAt - a.attempt.finishedAt);
}

/**
 * PRACTICE ESTIMATE ONLY. Accuracy is scaled to 40 questions, then read from this rough table.
 * It is not an official IELTS score and cannot become one: drills are shorter and untimed.
 */
export const ESTIMATE_TABLE: [minOutOf40: number, band: number][] = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6],
  [19, 5.5], [15, 5], [12, 4.5], [9, 4], [0, 3.5],
];
export const ESTIMATE_MIN_MARKS = 20;

export function practiceEstimate(attempts: Attempt[], module: "reading" | "listening") {
  const recent = attempts
    .filter((a) => a.module === module && a.basis === "marked" && countsForScores(a))
    .sort((a, b) => b.finishedAt - a.finishedAt);
  let score = 0;
  let total = 0;
  for (const a of recent) {
    if (total >= 60) break;
    score += a.score;
    total += a.total;
  }
  if (total < ESTIMATE_MIN_MARKS) return { ready: false as const, marksSoFar: total, marksNeeded: ESTIMATE_MIN_MARKS - total };
  const outOf40 = Math.round((score / total) * 40);
  const band = ESTIMATE_TABLE.find(([min]) => outOf40 >= min)![1];
  return { ready: true as const, score, total, outOf40, low: Math.max(3, band - 0.5), high: Math.min(9, band + 0.5) };
}
