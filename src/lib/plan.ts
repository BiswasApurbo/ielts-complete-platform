/** Adaptive study plan: generation, missed-day redistribution, re-prioritising. Pure functions. */
import { addDays, diffDays, type Day } from "./dates";
import type { ModuleId, SkillType } from "./types";

export type TaskKind = "practice" | "vocabulary" | "mistakes" | "full-set";

export interface PlanTask {
  id: string;
  kind: TaskKind;
  module: ModuleId | null;
  type: SkillType | null;
  /** A short version of a long task, used when the daily time is small. */
  short: boolean;
  minutes: number;
  done: boolean;
  /** Days this task was moved from, oldest first. */
  movedFrom: Day[];
}

export interface PlanDay {
  date: Day;
  /** Minutes this day was planned to take. */
  budget: number;
  light: boolean;
  tasks: PlanTask[];
  /** Tasks that were not finished on this day and were moved forward. */
  movedOut: { taskId: string; to: Day }[];
}

export interface StudyPlan {
  createdOn: Day;
  examDate: Day;
  dailyMinutes: number;
  days: PlanDay[];
  nextId: number;
}

export interface Need {
  type: SkillType;
  module: ModuleId;
  need: number;
}

export const MIN_DAILY = 15;
export const MAX_DAILY = 240;
export const MAX_DAYS = 365;
export const VOCAB_MINUTES = 8;
export const MISTAKE_MINUTES = 10;
export const FULL_SET_MINUTES = 25;

/** [normal minutes, short-version minutes] */
export function taskSizes(type: SkillType): [number, number | null] {
  if (type.startsWith("w2-")) return [45, 20];
  if (type.startsWith("w1-")) return [25, 12];
  if (type === "s-part1") return [8, null];
  if (type.startsWith("s-")) return [10, null];
  return [12, 8];
}

export function checkPlanInput(today: Day, examDate: Day, dailyMinutes: number): string | null {
  const days = diffDays(today, examDate);
  if (days < 1) return "Choose an exam date after today.";
  if (days > MAX_DAYS) return `Choose an exam date within ${MAX_DAYS} days.`;
  if (!Number.isFinite(dailyMinutes) || dailyMinutes < MIN_DAILY || dailyMinutes > MAX_DAILY) {
    return `Choose between ${MIN_DAILY} and ${MAX_DAILY} minutes a day.`;
  }
  return null;
}

/** The last two study days are light. With three or fewer days left, only the last one is. */
function lightCount(totalDays: number): number {
  return totalDays <= 1 ? 0 : totalDays <= 3 ? 1 : 2;
}

interface Maker {
  days: PlanDay[];
  nextId: number;
}

function makeDays(from: Day, examDate: Day, dailyMinutes: number, needs: Need[], startId: number): Maker {
  const total = diffDays(from, examDate);
  const light = lightCount(total);
  let nextId = startId;
  const task = (t: Partial<PlanTask> & Pick<PlanTask, "kind" | "minutes">): PlanTask => ({
    id: `t${nextId++}`, module: null, type: null, short: false, done: false, movedFrom: [], ...t,
  });
  // Stride scheduling: each type advances by 1/weight when it is used, so a type with double
  // the need turns up about twice as often, and no type is ever forgotten.
  const queue = needs.map((n, order) => {
    const step = 1 / (0.15 + Math.max(0, n.need));
    return { ...n, step, pos: step / 2, order };
  });

  const days: PlanDay[] = [];
  for (let i = 0; i < total; i++) {
    const date = addDays(from, i);
    const isLight = i >= total - light;
    const budget = isLight ? Math.max(10, Math.min(30, Math.round(dailyMinutes * 0.4))) : dailyMinutes;
    const tasks: PlanTask[] = [];
    let left = budget;
    const add = (t: PlanTask) => {
      tasks.push(t);
      left -= t.minutes;
    };
    if (isLight) {
      add(task({ kind: "vocabulary", minutes: VOCAB_MINUTES }));
      if (left >= MISTAKE_MINUTES) add(task({ kind: "mistakes", minutes: MISTAKE_MINUTES }));
      if (left >= 8 && needs.some((n) => n.type === "s-part1")) {
        add(task({ kind: "practice", type: "s-part1", module: "speaking", minutes: 8 }));
      }
      days.push({ date, budget, light: true, tasks, movedOut: [] });
      continue;
    }
    const weekly = i % 7 === 6;
    if (weekly && left >= FULL_SET_MINUTES + 8 && needs.some((n) => n.module === "reading")) {
      add(task({ kind: "full-set", module: "reading", minutes: FULL_SET_MINUTES }));
    }
    if (i % 7 === 3 && left >= 30) add(task({ kind: "mistakes", minutes: MISTAKE_MINUTES }));
    if (left >= VOCAB_MINUTES + 8) add(task({ kind: "vocabulary", minutes: VOCAB_MINUTES }));

    const usedToday = new Set<SkillType>();
    while (queue.length > 0) {
      const fits = queue
        .filter((q) => !usedToday.has(q.type))
        .map((q) => {
          const [full, short] = taskSizes(q.type);
          // The full version is wanted whenever a normal day has room for it.
          const canEverBeFull = full <= dailyMinutes - VOCAB_MINUTES;
          if (full <= left) return { q, minutes: full, short: false };
          if (short !== null && short <= left && !canEverBeFull) return { q, minutes: short, short: true };
          return null;
        })
        .filter((x) => x !== null)
        .sort((a, b) => a.q.pos - b.q.pos || a.q.order - b.q.order);
      const pick = fits[0];
      if (!pick) break;
      pick.q.pos += pick.q.step;
      usedToday.add(pick.q.type);
      add(task({ kind: "practice", type: pick.q.type, module: pick.q.module, minutes: pick.minutes, short: pick.short }));
    }
    days.push({ date, budget, light: false, tasks, movedOut: [] });
  }
  return { days, nextId };
}

export function buildPlan(input: { today: Day; examDate: Day; dailyMinutes: number; needs: Need[] }): StudyPlan {
  const problem = checkPlanInput(input.today, input.examDate, input.dailyMinutes);
  if (problem) throw new Error(problem);
  const needs = [...input.needs].sort((a, b) => b.need - a.need);
  const { days, nextId } = makeDays(input.today, input.examDate, input.dailyMinutes, needs, 1);
  return { createdOn: input.today, examDate: input.examDate, dailyMinutes: input.dailyMinutes, days, nextId };
}

export interface DayLoad {
  total: number;
  added: number;
  left: number;
  over: number;
}

export function dayLoad(day: PlanDay): DayLoad {
  const sum = (ts: PlanTask[]) => ts.reduce((s, t) => s + t.minutes, 0);
  const total = sum(day.tasks);
  return {
    total,
    added: sum(day.tasks.filter((t) => t.movedFrom.length > 0)),
    left: sum(day.tasks.filter((t) => !t.done)),
    over: Math.max(0, total - day.budget),
  };
}

/** Put a task on the open day with the least load. Light days are used only when nothing else is left. */
function place(days: PlanDay[], from: Day, t: PlanTask): Day | null {
  const open = days.filter((d) => d.date >= from);
  const normal = open.filter((d) => !d.light);
  const choices = normal.length ? normal : open;
  if (choices.length === 0) return null;
  const extra = (d: PlanDay) => dayLoad(d).total - d.budget;
  let best = choices[0];
  for (const d of choices) if (extra(d) < extra(best)) best = d;
  best.tasks.push(t);
  return best.date;
}

const clone = (p: StudyPlan): StudyPlan => ({
  ...p,
  days: p.days.map((d) => ({ ...d, tasks: [...d.tasks], movedOut: [...d.movedOut] })),
});

export interface Redistribution {
  plan: StudyPlan;
  moved: { task: PlanTask; from: Day; to: Day }[];
}

/**
 * Move every unfinished task from past days forward. Nothing is deleted: if the exam date has
 * passed there is no day to move to, so the tasks stay where they are and `moved` is empty.
 */
export function redistribute(plan: StudyPlan, today: Day): Redistribution {
  const late = plan.days.filter((d) => d.date < today && d.tasks.some((t) => !t.done));
  if (late.length === 0 || !plan.days.some((d) => d.date >= today)) return { plan, moved: [] };
  const next = clone(plan);
  const moved: Redistribution["moved"] = [];
  for (const day of next.days) {
    if (day.date >= today) break;
    for (const t of day.tasks.filter((x) => !x.done)) {
      const task = { ...t, movedFrom: [...t.movedFrom, day.date] };
      const to = place(next.days, today, task)!;
      day.tasks = day.tasks.filter((x) => x.id !== t.id);
      day.movedOut.push({ taskId: t.id, to });
      moved.push({ task, from: day.date, to });
    }
  }
  return { plan: next, moved };
}

/**
 * Rebuild the days after today from the newest needs. Kept exactly: past days, today, finished
 * tasks, and every task that was moved forward (they are placed again, never dropped).
 */
export function reprioritise(plan: StudyPlan, needs: Need[], today: Day, dailyMinutes = plan.dailyMinutes): StudyPlan {
  const tomorrow = addDays(today, 1);
  if (tomorrow >= plan.examDate) return plan;
  const kept = clone(plan).days.filter((d) => d.date <= today);
  const future = plan.days.filter((d) => d.date > today);
  const sorted = [...needs].sort((a, b) => b.need - a.need);
  const made = makeDays(tomorrow, plan.examDate, dailyMinutes, sorted, plan.nextId);
  for (const old of future) {
    const day = made.days.find((d) => d.date === old.date)!;
    day.movedOut.push(...old.movedOut);
    day.tasks.unshift(...old.tasks.filter((t) => t.done));
  }
  for (const t of future.flatMap((d) => d.tasks).filter((x) => !x.done && x.movedFrom.length > 0)) {
    place(made.days, tomorrow, t);
  }
  return { ...plan, dailyMinutes, days: [...kept, ...made.days], nextId: made.nextId };
}

export function setTaskDone(plan: StudyPlan, taskId: string, done: boolean): StudyPlan {
  return {
    ...plan,
    days: plan.days.map((d) =>
      d.tasks.some((t) => t.id === taskId)
        ? { ...d, tasks: d.tasks.map((t) => (t.id === taskId ? { ...t, done } : t)) }
        : d,
    ),
  };
}

/** Tick today's first open task that matches finished work. Returns the same object when nothing matches. */
export function completeMatching(plan: StudyPlan, today: Day, match: (t: PlanTask) => boolean): StudyPlan {
  const t = plan.days.find((d) => d.date === today)?.tasks.find((x) => !x.done && match(x));
  return t ? setTaskDone(plan, t.id, true) : plan;
}

export function planProgress(plan: StudyPlan): { done: number; total: number } {
  const all = plan.days.flatMap((d) => d.tasks);
  return { done: all.filter((t) => t.done).length, total: all.length };
}
