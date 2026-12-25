import { describe, expect, it } from "vitest";
import {
  CUE_CARDS,
  FLUENCY_CHECKLIST,
  PART1_SETS,
  PART3_SETS,
  SPEAKING_ITEMS,
  getSpeakingItem,
} from "@/content/speaking";

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
const countSentences = (text: string) => (text.match(/[.!?](?=\s|$)/g) ?? []).length;
const DASHES = /—|–/;

describe("speaking content", () => {
  it("has the planned number of items", () => {
    expect(PART1_SETS).toHaveLength(8);
    expect(CUE_CARDS).toHaveLength(10);
    expect(PART3_SETS).toHaveLength(8);
    expect(SPEAKING_ITEMS).toHaveLength(26);
    for (const set of [...PART1_SETS, ...PART3_SETS]) expect(set.questions).toHaveLength(4);
  });

  it("has unique ids that can be looked up", () => {
    const ids = [
      ...SPEAKING_ITEMS.map((i) => i.id),
      ...[...PART1_SETS, ...PART3_SETS].flatMap((s) => s.questions.map((q) => q.id)),
    ];
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of SPEAKING_ITEMS) {
      expect(item.id.startsWith(`s${item.part}-`)).toBe(true);
      expect(getSpeakingItem(item.id)).toBe(item);
    }
    for (const set of [...PART1_SETS, ...PART3_SETS]) {
      set.questions.forEach((q, i) => expect(q.id).toBe(`${set.id}-${i + 1}`));
    }
    expect(getSpeakingItem("nope")).toBeUndefined();
  });

  it("labels every speaker as made up", () => {
    for (const item of SPEAKING_ITEMS) expect(item.persona).toContain("made-up");
  });

  it.each(PART1_SETS.map((s) => [s.id, s] as const))("%s: short Part 1 answers", (_id, set) => {
    for (const q of set.questions) {
      const sentences = countSentences(q.sample);
      expect(sentences, q.id).toBeGreaterThanOrEqual(2);
      expect(sentences, q.id).toBeLessThanOrEqual(4);
      expect(countWords(q.sample), q.id).toBeGreaterThanOrEqual(25);
      expect(countWords(q.sample), q.id).toBeLessThanOrEqual(65);
      expect(countSentences(q.tip), q.id).toBe(1);
      expect(q.sample + q.tip).not.toMatch(DASHES);
    }
  });

  it.each(CUE_CARDS.map((c) => [c.id, c] as const))("%s: cue card shape and length", (_id, card) => {
    expect(card.bullets).toHaveLength(4);
    expect(card.bullets[3]).toMatch(/^and explain /);
    expect(card.sample.length).toBeGreaterThanOrEqual(2);
    expect(card.sample.length).toBeLessThanOrEqual(4);
    const words = countWords(card.sample.join(" "));
    expect(words).toBeGreaterThanOrEqual(200);
    expect(words).toBeLessThanOrEqual(260);
    expect(card.usefulPhrases.length).toBeGreaterThanOrEqual(5);
    expect(card.usefulPhrases.length).toBeLessThanOrEqual(6);
    expect(card.followUps).toHaveLength(2);
    expect(card.sample.join(" ")).not.toMatch(DASHES);
  });

  it.each(PART3_SETS.map((s) => [s.id, s] as const))("%s: developed Part 3 answers", (_id, set) => {
    for (const q of set.questions) {
      const sentences = countSentences(q.sample);
      expect(sentences, q.id).toBeGreaterThanOrEqual(4);
      expect(sentences, q.id).toBeLessThanOrEqual(6);
      expect(countWords(q.sample), q.id).toBeGreaterThanOrEqual(55);
      expect(countWords(q.sample), q.id).toBeLessThanOrEqual(110);
      expect(countSentences(q.tip), q.id).toBe(1);
      expect(q.sample + q.tip).not.toMatch(DASHES);
    }
  });

  it("has an 8-point fluency checklist", () => {
    expect(FLUENCY_CHECKLIST).toHaveLength(8);
    expect(new Set(FLUENCY_CHECKLIST.map((c) => c.id)).size).toBe(8);
    for (const c of FLUENCY_CHECKLIST) expect(c.label && c.help).toBeTruthy();
  });
});
