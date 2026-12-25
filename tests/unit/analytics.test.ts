import { describe, expect, it } from "vitest";
import {
  byModule, ESTIMATE_TABLE, openMistakes, practiceEstimate, scoreSeries, sumAttempts, trapCounts, typeSkill, weakestTypes,
} from "@/lib/analytics";
import { attempt, result } from "./helpers";

describe("score aggregation", () => {
  it("adds marks, not averages of percentages", () => {
    expect(sumAttempts([attempt("tfng", 1, 2), attempt("tfng", 8, 8)]).accuracy).toBeCloseTo(0.9);
  });
  it("is null with no work", () => expect(sumAttempts([]).accuracy).toBeNull());
  it("splits by module and leaves out transcript-only listening", () => {
    const m = byModule([attempt("tfng", 3, 5), attempt("l-gap-fill", 5, 5, 0, { withoutAudio: true }), attempt("l-matching", 1, 4)]);
    expect(m.reading.score).toBe(3);
    expect(m.listening).toMatchObject({ attempts: 1, score: 1, total: 4 });
    expect(m.speaking.accuracy).toBeNull();
  });
  it("orders points by time", () => {
    const pts = scoreSeries([attempt("tfng", 5, 5, 2), attempt("tfng", 0, 5, 1)], () => true);
    expect(pts.map((p) => p.percent)).toEqual([0, 100]);
  });
});

describe("weakest-type detection", () => {
  it("needs enough evidence", () => {
    expect(typeSkill("tfng", [attempt("tfng", 0, 3)]).level).toBe("new");
    expect(typeSkill("tfng", [attempt("tfng", 0, 5)]).level).toBe("weak");
  });
  it("sorts weakest first and skips strong types", () => {
    const w = weakestTypes([
      attempt("tfng", 3, 6), attempt("matching-headings", 1, 6), attempt("short-answer", 12, 12),
    ]);
    expect(w.map((x) => x.type)).toEqual(["matching-headings", "tfng"]);
  });
  it("lets recent work outweigh old work", () => {
    const up = typeSkill("tfng", [attempt("tfng", 1, 6, 0), attempt("tfng", 6, 6, 5)]);
    const down = typeSkill("tfng", [attempt("tfng", 6, 6, 0), attempt("tfng", 1, 6, 5)]);
    expect(up.mastery!).toBeGreaterThan(down.mastery!);
  });
  it("does not mix self-checks in unless asked", () => {
    const a = [attempt("w2-opinion", 1, 7)];
    expect(weakestTypes(a)).toEqual([]);
    expect(weakestTypes(a, { includeSelf: true })[0].type).toBe("w2-opinion");
  });
  it("respects switched-off modules", () => {
    expect(weakestTypes([attempt("l-gap-fill", 0, 6)], { modules: ["reading"] })).toEqual([]);
  });
});

describe("traps and mistakes", () => {
  const first = attempt("tfng", 0, 2, 0, { results: [result("a", "wrong", "false-vs-not-given"), result("b", "near-spelling")] });
  const later = attempt("tfng", 1, 2, 1, { results: [result("a", "correct", "false-vs-not-given"), result("b", "blank")] });
  it("counts exact slips and ignores blanks", () => {
    const t = trapCounts([first, later]);
    expect(t.map((x) => [x.trap, x.count])).toEqual([["false-vs-not-given", 1], ["spelling", 1]]);
  });
  it("a mistake closes when the latest answer is right", () => {
    expect(openMistakes([later, first]).map((m) => m.result.questionId)).toEqual(["b"]);
  });
});

describe("practice estimate", () => {
  it("waits for enough marks", () => {
    expect(practiceEstimate([attempt("tfng", 5, 6)], "reading")).toMatchObject({ ready: false, marksNeeded: 14 });
  });
  it("gives a range from recent marks", () => {
    const e = practiceEstimate([attempt("tfng", 15, 20)], "reading");
    expect(e).toMatchObject({ ready: true, outOf40: 30, low: 6.5, high: 7.5 });
  });
  it("never leaves the scale", () => {
    expect(practiceEstimate([attempt("tfng", 40, 40)], "reading")).toMatchObject({ high: 9 });
    expect(practiceEstimate([attempt("tfng", 0, 40)], "reading")).toMatchObject({ ready: true, low: 3 });
  });
  it("has a falling table that ends at zero", () => {
    const mins = ESTIMATE_TABLE.map(([m]) => m);
    expect(mins).toEqual([...mins].sort((a, b) => b - a));
    expect(mins.at(-1)).toBe(0);
  });
});
