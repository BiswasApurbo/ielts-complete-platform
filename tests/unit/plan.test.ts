import { describe, expect, it } from "vitest";
import {
  buildPlan, checkPlanInput, completeMatching, dayLoad, planProgress, redistribute, reprioritise, setTaskDone, type Need, type StudyPlan,
} from "@/lib/plan";
import { addDays } from "@/lib/dates";
import { ALL_TYPES, moduleOf } from "@/lib/labels";

const today = "2026-03-01";
const needs = (over: Partial<Record<string, number>> = {}): Need[] =>
  ALL_TYPES.map((type) => ({ type, module: moduleOf(type), need: over[type] ?? 0.5 }));
const make = (days: number, minutes = 60, over = {}) =>
  buildPlan({ today, examDate: addDays(today, days), dailyMinutes: minutes, needs: needs(over) });
const ids = (p: StudyPlan) => p.days.flatMap((d) => d.tasks.map((t) => t.id)).sort();
const count = (p: StudyPlan, type: string) => p.days.flatMap((d) => d.tasks).filter((t) => t.type === type).length;

describe("buildPlan", () => {
  it("rejects bad input with a clear message", () => {
    expect(checkPlanInput(today, today, 60)).toMatch(/after today/);
    expect(checkPlanInput(today, addDays(today, 400), 60)).toMatch(/365/);
    expect(checkPlanInput(today, addDays(today, 10), 5)).toMatch(/minutes/);
    expect(checkPlanInput(today, addDays(today, 10), NaN)).toMatch(/minutes/);
    expect(() => buildPlan({ today, examDate: today, dailyMinutes: 60, needs: needs() })).toThrow();
  });
  it.each([1, 2, 3, 4, 14, 90, 365])("covers every day before the exam (%i days)", (n) => {
    const p = make(n);
    expect(p.days).toHaveLength(n);
    expect(p.days[0].date).toBe(today);
    expect(p.days.at(-1)!.date).toBe(addDays(p.examDate, -1));
    for (const d of p.days) expect(d.tasks.length).toBeGreaterThan(0);
    expect(new Set(ids(p)).size).toBe(ids(p).length);
  });
  it.each([15, 20, 30, 45, 60, 120, 240])("never plans more than %i minutes and uses most of them", (m) => {
    for (const d of make(30, m).days) {
      expect(dayLoad(d).total).toBeLessThanOrEqual(d.budget);
      if (!d.light) expect(dayLoad(d).total).toBeGreaterThanOrEqual(m * 0.5);
    }
  });
  it("gives the weakest type more sessions", () => {
    const p = make(40, 60, { tfng: 1, "short-answer": 0.1 });
    expect(count(p, "tfng")).toBeGreaterThan(count(p, "short-answer") * 2);
    expect(count(p, "short-answer")).toBeGreaterThan(0);
  });
  it("starts with the weakest type", () => {
    const first = make(20, 60, { "matching-headings": 1 }).days[0].tasks.filter((t) => t.kind === "practice");
    expect(first[0].type).toBe("matching-headings");
  });
  it("includes every type over a month, also with little time", () => {
    for (const m of [30, 60]) for (const t of ALL_TYPES) expect(count(make(30, m), t), `${t} at ${m}`).toBeGreaterThan(0);
  });
  it("makes the last two days light", () => {
    const p = make(14, 90);
    expect(p.days.map((d) => d.light)).toEqual([...Array(12).fill(false), true, true]);
    for (const d of p.days.slice(-2)) {
      expect(dayLoad(d).total).toBeLessThanOrEqual(30);
      expect(d.tasks.every((t) => t.kind !== "practice" || t.type === "s-part1")).toBe(true);
    }
  });
  it("works with only one module", () => {
    const p = buildPlan({ today, examDate: addDays(today, 10), dailyMinutes: 60, needs: needs().filter((n) => n.module === "speaking") });
    expect(p.days.flatMap((d) => d.tasks).every((t) => t.module === null || t.module === "speaking")).toBe(true);
  });
});

describe("redistribute", () => {
  it("does nothing when no day was missed", () => {
    const p = make(14);
    expect(redistribute(p, today)).toEqual({ plan: p, moved: [] });
  });
  it("moves unfinished tasks forward and deletes nothing", () => {
    const p = make(14);
    const missed = p.days[0].tasks;
    const r = redistribute(p, addDays(today, 1));
    expect(ids(r.plan)).toEqual(ids(p));
    expect(r.moved).toHaveLength(missed.length);
    expect(r.plan.days[0].tasks).toEqual([]);
    expect(r.plan.days[0].movedOut).toHaveLength(missed.length);
    expect(r.moved.every((m) => m.to >= addDays(today, 1) && m.task.movedFrom.includes(today))).toBe(true);
  });
  it("leaves finished work where it was done", () => {
    const p0 = make(14);
    const done = p0.days[0].tasks[0].id;
    const r = redistribute(setTaskDone(p0, done, true), addDays(today, 1));
    expect(r.plan.days[0].tasks.map((t) => t.id)).toEqual([done]);
  });
  it("shows the added load honestly", () => {
    const p = make(6, 60);
    const r = redistribute(p, addDays(today, 3));
    const movedMinutes = r.moved.reduce((s, m) => s + m.task.minutes, 0);
    expect(r.plan.days.reduce((s, d) => s + dayLoad(d).added, 0)).toBe(movedMinutes);
    expect(r.plan.days.some((d) => dayLoad(d).over > 0)).toBe(true);
  });
  it("spreads the load and keeps light days light", () => {
    const r = redistribute(make(14, 60), addDays(today, 2));
    const normal = r.plan.days.filter((d) => d.date >= addDays(today, 2) && !d.light);
    const extra = normal.map((d) => dayLoad(d).added);
    expect(Math.max(...extra) - Math.min(...extra)).toBeLessThanOrEqual(60);
    expect(extra.filter((x) => x > 0).length).toBeGreaterThan(4);
    expect(r.plan.days.filter((d) => d.light).every((d) => dayLoad(d).added === 0)).toBe(true);
  });
  it("uses light days only when nothing else is left", () => {
    const p = make(6);
    const r = redistribute(p, addDays(today, 5));
    expect(ids(r.plan)).toEqual(ids(p));
    expect(r.plan.days[5].tasks.length).toBeGreaterThan(p.days[5].tasks.length);
  });
  it("is safe to run twice, and remembers a second miss", () => {
    const once = redistribute(make(14), addDays(today, 1)).plan;
    expect(redistribute(once, addDays(today, 1)).moved).toEqual([]);
    const all = redistribute(once, addDays(today, 11)).plan;
    expect(all.days.flatMap((d) => d.tasks).some((t) => t.movedFrom.length >= 2)).toBe(true);
    expect(ids(all)).toEqual(ids(once));
  });
  it("keeps tasks in place once the exam has passed", () => {
    const p = make(5);
    expect(redistribute(p, addDays(today, 9))).toEqual({ plan: p, moved: [] });
  });
});

describe("reprioritise", () => {
  it("follows new needs, keeps today, finished tasks and moved tasks", () => {
    const start = redistribute(make(20), addDays(today, 1)).plan;
    const now = addDays(today, 1);
    const early = start.days[5].tasks[0].id;
    const p = setTaskDone(start, early, true);
    const moved = p.days.filter((d) => d.date > now).flatMap((d) => d.tasks).filter((t) => t.movedFrom.length).map((t) => t.id);
    const q = reprioritise(p, needs({ "l-matching": 1.1 }), now);
    expect(q.days).toHaveLength(20);
    expect(q.days.slice(0, 2)).toEqual(p.days.slice(0, 2));
    expect(ids(q)).toEqual(expect.arrayContaining([early, ...moved]));
    expect(new Set(ids(q)).size).toBe(ids(q).length);
    expect(count(q, "l-matching")).toBeGreaterThan(count(p, "l-matching"));
  });
  it("does nothing on the last study day", () => {
    const p = make(3);
    expect(reprioritise(p, needs(), addDays(today, 2))).toBe(p);
  });
});

describe("checklist", () => {
  it("ticks and unticks", () => {
    const p = make(5);
    const id = p.days[0].tasks[0].id;
    const done = setTaskDone(p, id, true);
    expect(planProgress(done).done).toBe(1);
    expect(planProgress(setTaskDone(done, id, false)).done).toBe(0);
  });
  it("auto-ticks one matching task today only", () => {
    const p = make(14);
    const type = p.days[0].tasks.find((t) => t.kind === "practice")!.type;
    const q = completeMatching(p, today, (t) => t.type === type);
    expect(planProgress(q).done).toBe(1);
    expect(completeMatching(q, today, (t) => t.type === type)).toBe(q);
  });
});
