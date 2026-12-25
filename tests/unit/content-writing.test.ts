import { describe, expect, it } from "vitest";
import { WRITING_TASKS, getWritingTask } from "@/content/writing";
import type { Figure, WritingTask } from "@/lib/types";

const task1 = WRITING_TASKS.filter((t) => t.task === 1);
const task2 = WRITING_TASKS.filter((t) => t.task === 2);

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

function sharedRuns(a: string, b: string, size: number): string[] {
  const runs = (text: string) => {
    const words = normalise(text);
    return words.slice(0, Math.max(0, words.length - size + 1)).map((_, i) => words.slice(i, i + size).join(" "));
  };
  const inB = new Set(runs(b));
  return runs(a).filter((run) => inB.has(run));
}

/** "6,400" -> 6400, "3.5" -> 3.5. */
const numbersIn = (text: string) =>
  (text.replace(/(\d),(?=\d{3}\b)/g, "$1").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

function figureText(figure: Figure): string {
  switch (figure.kind) {
    case "line":
    case "bar":
      return [figure.title, ...figure.categories, ...figure.series.flatMap((s) => [s.name, ...s.values])].join(" | ");
    case "pie":
      return [figure.title, ...figure.pies.flatMap((p) => [p.title, ...p.slices.flatMap((s) => [s.name, s.value])])].join(" | ");
    case "table":
      return [figure.title, ...figure.columns, ...figure.rows.flatMap((r) => [r.label, ...r.cells])].join(" | ");
    case "map":
      // Coordinates are layout, not data the student can read, so they are left out.
      return [figure.title, ...figure.maps.flatMap((m) => [m.title, ...m.features.map((f) => f.label)])].join(" | ");
    case "process":
      return [figure.title, ...figure.steps.flatMap((s) => [s.title, s.detail])].join(" | ");
  }
}

const BANNED = [
  /this essay/i,
  /in this essay/i,
  /i will discuss/i,
  /i am going to/i,
  /will be discussed/i,
  /this report will/i,
  /—|–/,
];

describe("writing tasks", () => {
  it("has 9 Task 1 and 8 Task 2 questions, with every kind", () => {
    expect(task1).toHaveLength(9);
    expect(task2).toHaveLength(8);
    const count = (kind: string) => WRITING_TASKS.filter((t) => t.kind === kind).length;
    expect(["line", "bar", "pie", "table", "map", "process"].map(count)).toEqual([2, 2, 1, 2, 1, 1]);
    expect(["opinion", "discuss", "advantages", "problem-solution"].map(count)).toEqual([2, 2, 2, 2]);
  });

  it("has unique ids that can be looked up", () => {
    expect(new Set(WRITING_TASKS.map((t) => t.id)).size).toBe(WRITING_TASKS.length);
    for (const task of WRITING_TASKS) {
      expect(getWritingTask(task.id)).toBe(task);
      expect(task.id.startsWith(`w${task.task}-${task.kind}-`)).toBe(true);
    }
    expect(getWritingTask("nope")).toBeUndefined();
  });

  it.each(WRITING_TASKS.map((t) => [t.id, t] as const))("%s: sample and notes follow the rules", (_id, task) => {
    const words = countWords(task.sample.join(" "));
    const [min, max] = task.task === 1 ? [160, 200] : [265, 320];
    expect(words).toBeGreaterThanOrEqual(min);
    expect(words).toBeLessThanOrEqual(max);

    expect(sharedRuns(task.sample[0], task.prompt, 5)).toEqual([]);

    const allText = [
      ...task.sample,
      ...task.notes.brainstorm,
      ...task.notes.structure,
      ...task.notes.vocabulary.flatMap((v) => [v.term, v.meaning]),
    ].join(" ");
    for (const pattern of BANNED) expect(allText).not.toMatch(pattern);

    expect(task.notes.brainstorm.length).toBeGreaterThanOrEqual(4);
    expect(task.notes.brainstorm.length).toBeLessThanOrEqual(6);
    expect(task.notes.vocabulary.length).toBeGreaterThanOrEqual(8);
    expect(task.notes.vocabulary.length).toBeLessThanOrEqual(10);
    expect(task.notes.structure.length).toBeGreaterThanOrEqual(4);
    expect(task.notes.structure.length).toBeLessThanOrEqual(6);
  });
});

describe("Task 1", () => {
  it.each(task1.map((t) => [t.id, t] as const))("%s: shape and numbers match the figure", (_id, task: WritingTask) => {
    const figure = task.figure;
    if (!figure) throw new Error("missing figure");
    expect(figure.kind).toBe(task.kind);
    expect(task.minWords).toBe(150);
    expect(task.minutes).toBe(20);
    expect(task.sample).toHaveLength(4);
    expect(task.sample[1].startsWith("Overall,")).toBe(true);
    expect(task.prompt).toMatch(/Write at least 150 words\.$/);

    const sampleText = task.sample.join(" ");
    const derived = task.derived ?? [];
    for (const d of derived) expect(sampleText).toContain(d.value);

    const allowed = new Set([...numbersIn(figureText(figure)), ...derived.flatMap((d) => numbersIn(d.value))]);
    expect(numbersIn(sampleText).filter((n) => !allowed.has(n))).toEqual([]);
  });

  it("has well-formed figures", () => {
    for (const { figure } of task1) {
      if (!figure) throw new Error("missing figure");
      if (figure.kind === "line" || figure.kind === "bar") {
        expect(figure.series.length).toBeLessThanOrEqual(4);
        expect(figure.categories.length).toBeGreaterThanOrEqual(5);
        expect(figure.categories.length).toBeLessThanOrEqual(8);
        for (const s of figure.series) expect(s.values).toHaveLength(figure.categories.length);
      } else if (figure.kind === "pie") {
        for (const pie of figure.pies) {
          expect(pie.slices.length).toBeLessThanOrEqual(5);
          expect(pie.slices.reduce((sum, s) => sum + s.value, 0)).toBe(100);
        }
      } else if (figure.kind === "table") {
        // columns[0] is the heading of the row labels, so each row has columns.length - 1 cells.
        for (const row of figure.rows) expect(row.cells).toHaveLength(figure.columns.length - 1);
      } else if (figure.kind === "map") {
        for (const map of figure.maps) {
          expect(new Set(map.features.map((f) => f.id)).size).toBe(map.features.length);
          for (const f of map.features) {
            expect(Math.min(f.x, f.y)).toBeGreaterThanOrEqual(0);
            expect(f.x + f.w).toBeLessThanOrEqual(100);
            expect(f.y + f.h).toBeLessThanOrEqual(100);
            if (!["road", "path", "water"].includes(f.kind)) {
              expect(f.w).toBeGreaterThanOrEqual(12);
              expect(f.h).toBeGreaterThanOrEqual(10);
            }
          }
          // Only a path (such as a pier over the sea) may lie on top of another feature.
          const solid = map.features.filter((f) => f.kind !== "path");
          solid.forEach((a, i) =>
            solid.slice(i + 1).forEach((b) => {
              const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
              expect(overlap, `${a.id} overlaps ${b.id}`).toBe(false);
            }),
          );
        }
      } else if (figure.kind === "process") {
        expect(figure.steps.length).toBeGreaterThanOrEqual(6);
        expect(figure.steps.length).toBeLessThanOrEqual(9);
      }
    }
  });
});

describe("Task 2", () => {
  it.each(task2.map((t) => [t.id, t] as const))("%s: has the Task 2 shape", (_id, task: WritingTask) => {
    expect(task.figure).toBeUndefined();
    expect(task.minWords).toBe(250);
    expect(task.minutes).toBe(40);
    expect(task.sample.length).toBeGreaterThanOrEqual(4);
    expect(task.sample.length).toBeLessThanOrEqual(5);
    expect(task.prompt).toMatch(
      /Give reasons for your answer and include any relevant examples from your own knowledge or experience\. Write at least 250 words\.$/,
    );
  });
});
