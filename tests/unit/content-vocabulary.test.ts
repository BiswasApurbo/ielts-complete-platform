import { describe, expect, it } from "vitest";
import { VOCAB_TOPICS } from "@/content/vocabulary";

const words = VOCAB_TOPICS.flatMap((t) => t.words);
const dupes = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);

/** The first letters of the first word, short enough to allow endings such as -ed and -s ("overtook" keeps "over"). */
const start = (term: string) => {
  const first = term.toLowerCase().split(" ")[0];
  return first.slice(0, Math.max(3, Math.ceil(first.length / 2)));
};

describe("vocabulary content", () => {
  it("has 12 topics of 16 words", () => {
    expect(VOCAB_TOPICS).toHaveLength(12);
    for (const t of VOCAB_TOPICS) expect(t.words, t.id).toHaveLength(16);
  });

  it("has unique ids and terms", () => {
    expect(dupes(VOCAB_TOPICS.map((t) => t.id))).toEqual([]);
    expect(dupes(words.map((w) => w.id))).toEqual([]);
    expect(dupes(words.map((w) => w.term))).toEqual([]);
  });

  it("gives every word a Bangla meaning in Bengali script", () => {
    for (const w of words) {
      expect(w.bangla, w.id).toMatch(/[\u0980-\u09FF]/);
      expect(w.bangla, w.id).not.toMatch(/[A-Za-z]/);
    }
  });

  it("keeps meanings short and does not use the term to explain itself", () => {
    for (const w of words) {
      expect(w.meaning.split(/\s+/).length, w.id).toBeLessThanOrEqual(14);
      expect(` ${w.meaning.toLowerCase()} `, w.id).not.toContain(` ${w.term.toLowerCase()} `);
    }
  });

  it("uses the term in its example", () => {
    for (const w of words) {
      const tokens = w.example.toLowerCase().split(/[^a-z-]+/);
      expect(tokens.some((t) => t.startsWith(start(w.term))), w.id).toBe(true);
    }
  });
});
