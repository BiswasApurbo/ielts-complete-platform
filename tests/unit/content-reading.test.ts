import { describe, expect, it } from "vitest";
import {
  PASSAGES,
  READING_DRILLS,
  READING_GUIDES,
  getPassage,
  getReadingDrill,
} from "@/content/reading";
import { READING_TYPES } from "@/lib/labels";
import { passageSource, validateDrill } from "@/lib/validateContent";

const words = (t: string) => t.trim().split(/\s+/).length;
const allQuestions = READING_DRILLS.flatMap((d) => d.questions);
const mcqDrills = READING_DRILLS.filter((d) => d.type === "multiple-choice");
const NUMBER_WORDS = ["ONE", "TWO", "THREE"];

describe("reading passages", () => {
  it("has five passages with unique ids", () => {
    expect(PASSAGES.map((p) => p.id)).toEqual(["r1", "r2", "r3", "r4", "r5"]);
  });

  it.each(PASSAGES)("$id has 750-950 words in 6-8 labelled paragraphs", (p) => {
    const total = p.paragraphs.reduce((n, x) => n + words(x.text), 0);
    expect(total).toBeGreaterThanOrEqual(750);
    expect(total).toBeLessThanOrEqual(950);
    expect(p.paragraphs.length).toBeGreaterThanOrEqual(6);
    expect(p.paragraphs.length).toBeLessThanOrEqual(8);
    expect(p.paragraphs.map((x) => x.label)).toEqual([..."ABCDEFGH"].slice(0, p.paragraphs.length));
  });
});

describe("reading drills", () => {
  it.each(READING_DRILLS)("$id agrees with its passage", (d) => {
    const passage = getPassage(d.sourceId);
    expect(passage).toBeDefined();
    expect(validateDrill(d, passageSource(passage!))).toEqual([]);
    expect(d.questions.length).toBeGreaterThanOrEqual(4);
    expect(d.questions.length).toBeLessThanOrEqual(7);
  });

  it("uses unique ids that follow the drill id", () => {
    expect(new Set(READING_DRILLS.map((d) => d.id)).size).toBe(READING_DRILLS.length);
    expect(new Set(allQuestions.map((q) => q.id)).size).toBe(allQuestions.length);
    for (const d of READING_DRILLS) {
      expect(d.id.startsWith(`${d.sourceId}-`)).toBe(true);
      expect(d.questions.map((q) => q.id)).toEqual(d.questions.map((_, i) => `${d.id}-${i + 1}`));
      expect(getReadingDrill(d.id)).toBe(d);
    }
  });

  it("has at least 23 drills and two for every question type", () => {
    expect(READING_DRILLS.length).toBeGreaterThanOrEqual(23);
    for (const type of READING_TYPES) {
      expect(READING_DRILLS.filter((d) => d.type === type).length, type).toBeGreaterThanOrEqual(2);
    }
  });

  it("has summaries with and without a word bank", () => {
    const summaries = READING_DRILLS.filter((d) => d.type === "summary-completion");
    expect(summaries.some((d) => d.options)).toBe(true);
    expect(summaries.some((d) => !d.options)).toBe(true);
  });

  it("states the same word limit in the instructions as the marking uses", () => {
    for (const d of READING_DRILLS.filter((x) => x.maxWords !== undefined)) {
      const word = NUMBER_WORDS[d.maxWords! - 1];
      const stated = d.maxWords === 1 ? "ONE WORD ONLY" : `NO MORE THAN ${word} WORDS`;
      expect(d.instructions, d.id).toContain(stated);
      expect(d.instructions.includes("NUMBER"), d.id).toBe(Boolean(d.allowNumber));
    }
  });

  it("gives completion answers in passage order", () => {
    const ordered = ["tfng", "sentence-completion", "summary-completion", "short-answer", "multiple-choice", "diagram-labelling"];
    for (const d of READING_DRILLS.filter((x) => ordered.includes(x.type))) {
      const passage = getPassage(d.sourceId)!;
      const at = d.questions.map((q) => {
        const p = passage.paragraphs.findIndex((x) => x.label === q.evidence.ref);
        return p * 100_000 + passage.paragraphs[p].text.indexOf(q.evidence.quote);
      });
      expect(at, d.id).toEqual([...at].sort((a, b) => a - b));
    }
  });
});

describe("answer keys cannot be guessed from a pattern", () => {
  it("varies TRUE / FALSE / NOT GIVEN", () => {
    const patterns = READING_DRILLS.filter((d) => d.type === "tfng").map((d) => {
      const keys = d.questions.map((q) => q.answer[0]);
      expect(keys.some((k, i) => i > 1 && k === keys[i - 1] && k === keys[i - 2]), d.id).toBe(false);
      return keys.join();
    });
    expect(new Set(patterns).size).toBe(patterns.length);
  });

  it("varies multiple-choice letters", () => {
    for (const d of mcqDrills) {
      expect(new Set(d.questions.map((q) => q.answer.join())).size, d.id).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(mcqDrills.map((d) => d.questions.map((q) => q.answer.join("")).join())).size).toBe(mcqDrills.length);
    expect(allQuestions.filter((q) => q.choose === 2).length).toBeGreaterThanOrEqual(2);
  });

  it("does not make the longest option the right one in more than half of the questions", () => {
    const qs = mcqDrills.flatMap((d) => d.questions);
    const longestIsRight = qs.filter((q) => {
      const longest = Math.max(...q.options!.map((o) => o.text.length));
      return q.options!.some((o) => o.text.length === longest && q.answer.includes(o.key));
    });
    expect(longestIsRight.length / qs.length).toBeLessThanOrEqual(0.5);
  });
});

describe("plain English help", () => {
  it("has a 4-5 step guide for every type", () => {
    for (const type of READING_TYPES) {
      const g = READING_GUIDES[type];
      expect(g.steps.length).toBeGreaterThanOrEqual(4);
      expect(g.steps.length).toBeLessThanOrEqual(5);
      expect(g.what && g.watchOut && g.tip).toBeTruthy();
    }
  });

  it("uses no em dashes in guides or explanations", () => {
    const text = JSON.stringify(READING_GUIDES) + allQuestions.map((q) => q.explanation).join(" ");
    expect(text).not.toMatch(/\u2014/);
  });
});
