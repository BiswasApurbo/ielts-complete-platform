import { describe, expect, it } from "vitest";
import { addDays, diffDays, isDay, streak } from "@/lib/dates";
import { grade, reviewQueue } from "@/lib/leitner";
import { announcesItself, checklistFor, countWords, essayHints, longestSharedRun } from "@/lib/essayCheck";
import { addMark, clearRange, segments, sentenceNumber, sentences } from "@/lib/textMarks";
import { cleanState, EMPTY_STATE, exportState, importState } from "@/lib/state";
import { buildPlan } from "@/lib/plan";
import { attempt, result } from "./helpers";

describe("dates", () => {
  it("crosses months, leap days and clock changes", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(diffDays("2026-03-28", "2026-03-30")).toBe(2);
    expect(diffDays("2026-12-31", "2027-01-01")).toBe(1);
  });
  it("checks real dates", () => {
    expect(isDay("2026-02-30")).toBe(false);
    expect(isDay("2026-02-28")).toBe(true);
  });
  it("counts a streak and forgives a day that has not ended", () => {
    const d = ["2026-01-01", "2026-01-02", "2026-01-03"];
    expect(streak(d, "2026-01-03")).toBe(3);
    expect(streak(d, "2026-01-04")).toBe(3);
    expect(streak(d, "2026-01-05")).toBe(0);
  });
});

describe("leitner", () => {
  const day = "2026-01-01";
  it("moves up when known and back to one when not", () => {
    const a = grade(undefined, true, day);
    expect(a).toMatchObject({ box: 2, due: "2026-01-03" });
    const b = grade(a, true, a.due);
    expect(b.box).toBe(3);
    expect(grade(b, false, day)).toMatchObject({ box: 1, due: day, seen: 3, known: 2 });
  });
  it("stops at box 5", () => {
    let c = grade(undefined, true, day);
    for (let i = 0; i < 9; i++) c = grade(c, true, day);
    expect(c.box).toBe(5);
  });
  it("queues due cards before new ones", () => {
    const words = ["a", "b", "c"].map((id) => ({ id }));
    const cards = { a: { box: 2 as const, due: "2026-02-01", seen: 1, known: 1 }, c: { box: 1 as const, due: day, seen: 1, known: 0 } };
    expect(reviewQueue(words, cards, day, 5).map((w) => w.id)).toEqual(["c", "b"]);
  });
});

describe("essay check", () => {
  it("counts words the way a person would", () => {
    expect(countWords("It's a well-known fact: 45% of 1,200 people.")).toBe(8);
    expect(countWords("  ")).toBe(0);
    expect(countWords("one\n\ntwo")).toBe(2);
  });
  it("finds copied phrases", () => {
    const r = longestSharedRun("The chart shows the number of people who cycle.", "The graph below shows the number of people who walk");
    expect(r).toEqual({ length: 6, text: "shows the number of people who" });
  });
  it("flags announcing sentences", () => {
    expect(announcesItself("This essay will discuss both sides.")).toBe(true);
    expect(announcesItself("In this essay, I look at...")).toBe(true);
    expect(announcesItself("I believe that towns need trees.")).toBe(false);
  });
  it("sees an overview only when there is one", () => {
    expect(essayHints("A.\n\nOverall, sales rose.", "x", 1).hasOverview).toBe(true);
    expect(essayHints("A.", "x", 1).hasOverview).toBe(false);
  });
  it("asks for an overview in Task 1 only", () => {
    expect(checklistFor(1).some((c) => c.id === "overview")).toBe(true);
    expect(checklistFor(2).some((c) => c.id === "overview")).toBe(false);
  });
});

describe("text marks", () => {
  const m = (start: number, end: number, style: "highlight" | "underline" = "highlight") => ({ ref: "A", start, end, style });
  it("joins overlapping marks of one style only", () => {
    let a = addMark([], m(0, 5));
    a = addMark(a, m(3, 9));
    a = addMark(a, m(4, 6, "underline"));
    expect(a.map((x) => [x.style, x.start, x.end])).toEqual([["highlight", 0, 9], ["underline", 4, 6]]);
    expect(addMark(a, m(4, 4))).toBe(a);
  });
  it("cuts a mark when the middle is cleared", () => {
    expect(clearRange(addMark([], m(0, 10)), "A", 3, 6).map((x) => [x.start, x.end])).toEqual([[0, 3], [6, 10]]);
  });
  it("splits text without gaps", () => {
    const s = segments(20, addMark([], m(2, 8)), [{ start: 5, end: 12 }]);
    expect(s.map((x) => [x.start, x.end, x.highlight, x.evidence])).toEqual([
      [0, 2, false, false], [2, 5, true, false], [5, 8, true, true], [8, 12, false, true], [12, 20, false, false],
    ]);
  });
  it("finds sentence numbers", () => {
    const t = "Dr. Lee came first. He left at 3.5 metres. Was it true? Yes.";
    expect(sentences(t).map((x) => t.slice(x.start, x.end))).toHaveLength(4);
    expect(sentenceNumber(t, "3.5 metres")).toBe("sentence 2");
    expect(sentenceNumber(t, "3.5 metres. Was it")).toBe("sentences 2-3");
  });
});

describe("saved state", () => {
  const full = {
    ...EMPTY_STATE,
    attempts: [attempt("tfng", 1, 2, 0, { results: [result("a", "wrong")], marks: [{ id: "x", ref: "A", start: 0, end: 4, style: "highlight" as const }] })],
    plan: buildPlan({ today: "2026-01-01", examDate: "2026-01-20", dailyMinutes: 60, needs: [{ type: "tfng", module: "reading", need: 1 }] }),
    vocab: { w: grade(undefined, true, "2026-01-01") },
    activeDays: ["2026-01-01"],
  };
  it("survives export and import unchanged", () => {
    expect(importState(exportState(full, new Date(0)))).toEqual({ ok: true, state: full });
  });
  it("rejects other files", () => {
    expect(importState("nope").ok).toBe(false);
    expect(importState('{"a":1}').ok).toBe(false);
    expect(importState('{"app":"ielts-complete-platform","state":{"version":99}}').ok).toBe(false);
  });
  it("drops broken records and keeps good ones", () => {
    const s = cleanState({ ...full, attempts: [...full.attempts, { id: 1 }, null, { ...full.attempts[0], score: 9 }], plan: { days: "x" }, settings: { rate: 99, modules: { reading: false, listening: false, writing: false, speaking: false } } });
    expect(s.attempts).toHaveLength(1);
    expect(s.plan).toBeNull();
    expect(s.settings.rate).toBe(1.5);
    expect(s.settings.modules.reading).toBe(true);
  });
  it("starts empty from rubbish", () => {
    for (const x of [null, 3, "x", []]) expect(cleanState(x)).toEqual(EMPTY_STATE);
  });
});
