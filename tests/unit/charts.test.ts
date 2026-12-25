import { describe, expect, it } from "vitest";
import { WRITING_TASKS } from "@/content/writing";
import { CATALOG } from "@/content/catalog";
import { axis, columnRects, linePoints, pieSlices, polar, seriesAxis, wrapLabel, type Frame } from "@/lib/chartMath";
import { ALL_TYPES } from "@/lib/labels";
import { rankNeeds } from "@/lib/focus";
import { taskHref, taskTitle } from "@/lib/taskLink";
import type { PlanTask } from "@/lib/plan";
import { T0 } from "./helpers";

const f: Frame = { left: 50, top: 10, width: 500, height: 300 };
const figures = WRITING_TASKS.flatMap((t) => (t.figure ? [{ id: t.id, fig: t.figure }] : []));

describe("charts draw their own data", () => {
  for (const { id, fig } of figures) {
    if (fig.kind === "line" || fig.kind === "bar") {
      it(`${id}: reading heights back gives the table values`, () => {
        const { max, ticks } = seriesAxis(fig);
        expect(ticks[0]).toBe(0);
        expect(ticks.at(-1)).toBe(max);
        expect(max).toBeGreaterThanOrEqual(Math.max(...fig.series.flatMap((s) => s.values)));
        const back = (y: number) => ((f.top + f.height - y) / f.height) * max;
        fig.series.forEach((s, si) => {
          const ys = fig.kind === "line" ? linePoints(s.values, max, f).map((p) => p.y) : columnRects(fig, max, f)[si].map((r) => r.y);
          ys.forEach((y, i) => expect(back(y)).toBeCloseTo(s.values[i], 6));
        });
      });
      if (fig.kind === "bar") {
        it(`${id}: bars never overlap`, () => {
          const rects = columnRects(fig, seriesAxis(fig).max, f).flat().sort((a, b) => a.x - b.x);
          for (let i = 1; i < rects.length; i++) expect(rects[i].x).toBeGreaterThanOrEqual(rects[i - 1].x + rects[i - 1].width);
        });
      }
    }
    if (fig.kind === "pie") {
      it(`${id}: angles match the shares`, () => {
        for (const p of fig.pies) {
          const s = pieSlices(p);
          s.forEach((x, i) => expect(((x.end - x.start) / 360) * 100).toBeCloseTo(p.slices[i].value, 6));
          expect(s.at(-1)!.end).toBeCloseTo(360, 6);
        }
      });
    }
  }
  it("draws percentages on a scale that stops at 100", () => {
    for (const { fig } of figures) if ((fig.kind === "line" || fig.kind === "bar") && fig.unit === "%") expect(seriesAxis(fig).max).toBeLessThanOrEqual(100);
  });
});

describe("chart helpers", () => {
  it("picks round axes", () => {
    expect(axis(90).ticks).toEqual([0, 20, 40, 60, 80, 100]);
    expect(axis(160).max).toBe(200);
    expect(axis(0).max).toBeGreaterThan(0);
    expect(axis(0.7).max).toBeGreaterThanOrEqual(0.7);
  });
  it("starts at 12 o'clock and goes clockwise", () => {
    const top = polar(0, 0, 10, 0);
    const right = polar(0, 0, 10, 90);
    expect([top.x, top.y, right.x, right.y].map((n) => Math.round(n))).toEqual([0, -10, 10, 0]);
  });
  it("wraps only at spaces", () => expect(wrapLabel("Hotels and restaurants", 11)).toEqual(["Hotels and", "restaurants"]));
});

describe("plan links", () => {
  const task = (p: Partial<PlanTask>): PlanTask => ({ id: "t", kind: "practice", module: null, type: null, short: false, minutes: 10, done: false, movedFrom: [], ...p });
  it("has something to practise for every type", () => {
    for (const type of ALL_TYPES) {
      expect(taskHref(task({ type }), CATALOG, []), type).not.toBe("/");
      expect(taskTitle(task({ type, short: true }))).toContain(":");
    }
  });
  it("sends a full set to the least practised passage", () => {
    expect(taskHref(task({ kind: "full-set" }), CATALOG, [])).toBe("/reading/passage/r1");
  });
  it("mixes modules when nothing is known yet", () => {
    expect(new Set(rankNeeds(ALL_TYPES, [], T0).slice(0, 4).map((n) => n.module)).size).toBe(4);
  });
});
